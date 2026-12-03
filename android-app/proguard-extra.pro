# SpendPattern: R8 rules for the Capacitor WebView app (added 03.12.2026).
# Capacitor finds plugins and their methods by reflection, and the WebView calls Java through JavascriptInterface.
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod,Exceptions,SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep @com.getcapacitor.NativePlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepclassmembers class * { @com.getcapacitor.PluginMethod public <methods>; }
-keep class app.spendpattern.finance.** { *; }
-dontwarn com.getcapacitor.**
-dontwarn org.apache.cordova.**
