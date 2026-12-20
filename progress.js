/* Shared course progress: device first, then Supabase (union merge — cloud can only ADD completions). */
(function () {
  "use strict";

  var SUPABASE_URL = "https://afwsnowjrpbpffnseprd.supabase.co";
  var SUPABASE_KEY = "sb_publishable_grF95_eRB6wMTDqsT1qXkg_PgRgm9dm";

  var body = document.body;
  if (!body) return;

  var course = body.getAttribute("data-course");
  var storageKey = body.getAttribute("data-storage-key");
  if (!course || !storageKey) return;

  var progressText = document.getElementById("progressText");
  var progressBar = document.getElementById("progressBar");
  var syncStatus = document.getElementById("syncStatus");

  var client = null;
  var currentUser = null;
  var pushTimer = null;

  function setStatus(message) {
    if (syncStatus) syncStatus.textContent = message;
  }

  function boxes() {
    return Array.prototype.slice.call(
      document.querySelectorAll('input.complete[type="checkbox"]')
    );
  }

  function chapterId(box) {
    var section = box.closest("section[id^='chapter-'], [id^='chapter-']");
    if (section && section.id && section.id.indexOf("chapter-") === 0) {
      return section.id;
    }
    if (box.dataset && box.dataset.chapter) {
      return "chapter-" + box.dataset.chapter;
    }
    return null;
  }

  function readLocal() {
    try {
      var raw = JSON.parse(localStorage.getItem(storageKey) || "[]");
      return Array.isArray(raw) ? raw : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocal(list) {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify(list.map(function (box) { return !!box.checked; }))
      );
      return true;
    } catch (e) {
      setStatus("Unable to save progress in this browser.");
      return false;
    }
  }

  function paint() {
    var list = boxes();
    var done = list.filter(function (box) { return box.checked; }).length;
    var pct = list.length ? Math.round((done / list.length) * 100) : 0;
    if (progressText) {
      progressText.textContent =
        pct + "% completed (" + done + "/" + list.length + " chapters)";
    }
    if (progressBar) progressBar.style.width = pct + "%";
  }

  function applyLocal() {
    var saved = readLocal();
    boxes().forEach(function (box, index) {
      if (typeof saved[index] === "boolean") box.checked = saved[index];
    });
    paint();
  }

  function schedulePush() {
    if (!client || !currentUser) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      pushCloud().catch(function (error) {
        console.error(error);
        setStatus("Saved on this device. Cloud sync needs attention.");
      });
    }, 350);
  }

  function pushCloud() {
    if (!client || !currentUser) return Promise.resolve();
    var now = new Date().toISOString();
    var rows = boxes().map(function (box) {
      var id = chapterId(box);
      if (!id) return null;
      return {
        user_id: currentUser.id,
        course_slug: course,
        lesson_id: id,
        completed: box.checked,
        completed_at: box.checked ? now : null,
        updated_at: now
      };
    }).filter(Boolean);

    if (!rows.length) return Promise.resolve();

    return client
      .from("lesson_progress")
      .upsert(rows, { onConflict: "user_id,course_slug,lesson_id" })
      .then(function (result) {
        if (result.error) throw result.error;
        setStatus("✓ Progress saved on this device and synced to your account.");
      });
  }

  function pullCloud() {
    return client
      .from("lesson_progress")
      .select("lesson_id, completed")
      .eq("user_id", currentUser.id)
      .eq("course_slug", course)
      .then(function (result) {
        if (result.error) throw result.error;
        var map = {};
        (result.data || []).forEach(function (row) {
          if (row.completed === true && row.lesson_id) map[row.lesson_id] = true;
        });
        /* Union: a cloud "false" must never untick a chapter the learner completed. */
        boxes().forEach(function (box) {
          var id = chapterId(box);
          if (id && map[id]) box.checked = true;
        });
        writeLocal(boxes());
        paint();
      });
  }

  document.addEventListener("change", function (event) {
    var target = event.target;
    if (!target || !target.classList || !target.classList.contains("complete")) return;
    if (target.type !== "checkbox") return;
    paint();
    writeLocal(boxes());
    setStatus("✓ Progress saved on this device.");
    schedulePush();
  });

  applyLocal();
  setStatus("Progress is saved on this device.");

  function bootCloud() {
    if (!window.supabase || typeof window.supabase.createClient !== "function") {
      setStatus("✓ Progress saved on this device.");
      return;
    }

    try {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
    } catch (error) {
      console.error(error);
      setStatus("✓ Progress saved on this device.");
      return;
    }

    client.auth.getSession().then(function (result) {
      if (result.error) throw result.error;
      currentUser = result.data && result.data.session ? result.data.session.user : null;
      if (!currentUser) {
        setStatus("✓ Saved on this device. Sign in to sync this course to your dashboard.");
        return;
      }
      return pullCloud().then(function () {
        return pushCloud();
      });
    }).catch(function (error) {
      console.error(error);
      setStatus("✓ Saved on this device. Cloud sync is unavailable right now.");
    });

    client.auth.onAuthStateChange(function (event, session) {
      if (event === "SIGNED_OUT") {
        currentUser = null;
        setStatus("Signed out. Progress on this device is still saved.");
        return;
      }
      if (session && session.user) {
        currentUser = session.user;
        pullCloud().then(pushCloud).catch(function (error) {
          console.error(error);
        });
      }
    });
  }

  bootCloud();
})();
