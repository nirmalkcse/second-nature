/* Office says its theme through a script, not CSS. This puts the four colours on html as --office- names, for host.css to use. */
(function () {
  var root = document.documentElement;
  function dark(hex) { var n = parseInt(String(hex).slice(1), 16); return (n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11 < 128; }
  function paint(theme) {
    if (!theme || !theme.bodyBackgroundColor) return;
    var put = { '--office-ground': theme.bodyBackgroundColor, '--office-ink': theme.bodyForegroundColor, '--office-raise': theme.controlBackgroundColor, '--office-raise-ink': theme.controlForegroundColor };
    for (var name in put) if (put[name]) root.style.setProperty(name, put[name]);
    root.setAttribute('data-dark', String(dark(theme.bodyBackgroundColor))); // isDarkTheme is missing in Outlook, so it is worked out
  }
  function read() { paint(window.Office && Office.context && Office.context.officeTheme); }
  if (window.Office && Office.onReady) Office.onReady(function () {
    read();
    var box = Office.context && Office.context.mailbox; // Outlook tells you when the theme changes
    if (box && box.addHandlerAsync && Office.EventType && Office.EventType.OfficeThemeChanged) box.addHandlerAsync(Office.EventType.OfficeThemeChanged, function (e) { paint(e.officeTheme); });
  });
  window.addEventListener('focus', read); // elsewhere, look again when the pane is used
})();
