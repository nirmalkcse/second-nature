/* Teams says the name of its theme: default, dark, contrast or glass. This puts it on html as data-theme, for host.css to use.
   The name in the address ({app.theme} in the manifest) is there before the first paint; the script library tells you of a change. */
(function () {
  function paint(name) { if (name) document.documentElement.setAttribute('data-theme', name); }
  var said = /[?&]theme=([a-z]+)/.exec(location.search || ''); if (said) paint(said[1]);
  var app = window.microsoftTeams && microsoftTeams.app; // bundle @microsoft/teams-js, or load it before this file
  if (app) app.initialize().then(function () { return app.getContext(); }).then(function (c) { paint(c.app.theme); app.registerOnThemeChangeHandler(paint); });
})();
