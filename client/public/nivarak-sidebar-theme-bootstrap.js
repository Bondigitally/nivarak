(function () {
  try {
    var k = "nivarak-sidebar-theme";
    var p = localStorage.getItem(k);
    if (p !== "light" && p !== "dark" && p !== "system") p = "system";
    var t =
      p === "light" || p === "dark"
        ? p
        : matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light";
    document.documentElement.setAttribute("data-sidebar-theme", t);
  } catch (e) {}
})();