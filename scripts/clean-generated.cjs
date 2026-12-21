const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
for (const name of ['app/build.gradle', 'app/src/main/AndroidManifest.xml', 'app/src/main/res/values/strings.xml', 'gradlew.bat', 'app/src/main/java/ir/narjin/panel/Application.java', 'app/src/main/java/ir/narjin/panel/DelegationService.java', 'app/src/main/java/ir/narjin/panel/LauncherActivity.java', 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml']) {
  const file = path.join(root, name);
  const text = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n').replace(/[ \t]+(?=\n)/g, '').replace(/\n+$/g, '\n');
  fs.writeFileSync(file, text);
}
