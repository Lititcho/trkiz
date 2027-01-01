# يضيف إذن الميكروفون، ورابط الرجوع من Google، ورقم النسخة
import os,re,pathlib
m=pathlib.Path('android/app/src/main/AndroidManifest.xml');s=m.read_text()
s=s.replace('</manifest>','    <uses-permission android:name="android.permission.RECORD_AUDIO" />\n    <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />\n</manifest>')
f='''    <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="site.tarkiz.app" />
            </intent-filter>
        </activity>'''
assert '</activity>' in s
m.write_text(s.replace('</activity>',f,1))
n=os.environ.get('VER','1');g=pathlib.Path('android/app/build.gradle');t=g.read_text()
t,a=re.subn(r'versionCode \d+','versionCode '+n,t);t,b=re.subn(r'versionName "[^"]*"','versionName "1.0.'+n+'"',t)
assert a==1 and b==1
g.write_text(t)
