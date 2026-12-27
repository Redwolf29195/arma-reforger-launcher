// SPDX-License-Identifier: GPL-3.0-only
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function localizer(language) {
  const context = { window: {}, localStorage: { getItem: () => language } };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/renderer/i18n.js'), 'utf8'), context);
  return context.window.launcherI18n.localizeError;
}

test('launch errors keep localized process details without the Electron IPC prefix', () => {
  for (const [lang, message] of [
    ['ru', 'Закройте Arma Reforger перед применением пресета или загрузкой модов.'],
    ['en', 'Close Arma Reforger before applying a preset or starting mod downloads.']
  ]) {
    const localize = localizer(lang);
    const details = message + ' (ArmaReforgerSteam.exe, PID 1234)';
    assert.equal(localize("Error invoking remote method 'game:launch': Error: " + details), details);
    assert.equal(localize("Error invoking remote method 'game:launch': " + message), message);
    assert.equal(localize(details), details);
  }
});

test('a process query failure is translated after removing the IPC prefix', () => {
  const message = 'Не удалось проверить, запущена ли Arma Reforger. Повторите попытку.';
  const wrapped = "Error invoking remote method 'game:launch': Error: " + message;
  assert.equal(localizer('ru')(wrapped), message);
  assert.equal(localizer('en')(wrapped), 'Could not check whether Arma Reforger is running. Please try again.');
});
