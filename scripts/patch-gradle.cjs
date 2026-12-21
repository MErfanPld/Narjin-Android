const fs = require('node:fs');
const path = require('node:path');
const file = path.resolve(__dirname, '../app/build.gradle');
let content = fs.readFileSync(file, 'utf8');
const signing = `    signingConfigs {
        release {
            def keystorePath = System.getenv('NARJIN_KEYSTORE_PATH')
            def password = System.getenv('NARJIN_KEYSTORE_PASSWORD')
            if (keystorePath && password) {
                storeFile file(keystorePath)
                storePassword password
                keyAlias System.getenv('NARJIN_KEY_ALIAS') ?: 'narjin'
                keyPassword System.getenv('NARJIN_KEY_PASSWORD') ?: password
            }
        }
    }
`;
if (!content.includes('signingConfigs {')) {
  content = content.replace('    buildTypes {', `${signing}    buildTypes {`);
  content = content.replace('        release {\n            minifyEnabled true', '        release {\n            signingConfig signingConfigs.release\n            minifyEnabled true');
}
fs.writeFileSync(file, content);
