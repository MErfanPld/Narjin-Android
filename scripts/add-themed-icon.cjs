const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const adaptive = path.join(root, 'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml');
let xml = fs.readFileSync(adaptive, 'utf8');
if (!xml.includes('<monochrome')) {
  xml = xml.replace('    <foreground android:drawable="@android:color/transparent" />',
    '    <foreground android:drawable="@android:color/transparent" />\n    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />');
  fs.writeFileSync(adaptive, xml);
}
const vector = `<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="108" android:viewportHeight="108">
    <path android:fillColor="@android:color/transparent"
        android:strokeColor="#FF000000" android:strokeWidth="9"
        android:strokeLineCap="round" android:strokeLineJoin="round"
        android:pathData="M30,76 L30,32 L78,76 L78,32" />
</vector>\n`;
fs.mkdirSync(path.join(root, 'app/src/main/res/drawable'), { recursive: true });
fs.writeFileSync(path.join(root, 'app/src/main/res/drawable/ic_launcher_monochrome.xml'), vector);
