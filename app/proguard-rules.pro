# Keep kotlinx.serialization models for Neon Cloud API & DataStore persistence
-keepattributes *Annotation*,InnerClasses,Signature
-dontnote kotlinx.serialization.SerializationKt
-keepclassmembers class kotlinx.serialization.json.** {
    *** Companion;
}
-keepclasseswithmembers class kotlinx.serialization.json.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep,includedescriptorclasses class id.juragannusantara.app.data.**$$serializer { *; }
-keepclassmembers class id.juragannusantara.app.data.** {
    *** Companion;
}
-keepclasseswithmembers class id.juragannusantara.app.data.** {
    kotlinx.serialization.KSerializer serializer(...);
}
-keep class id.juragannusantara.app.data.** { *; }
-keepclassmembers class * extends androidx.lifecycle.AndroidViewModel {
    public <init>(android.app.Application);
}
