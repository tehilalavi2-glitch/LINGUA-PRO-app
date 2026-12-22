# Keep Room entities and Compose models safe during release shrinking
-keep class com.linguapro.offline.data.** { *; }
-dontwarn androidx.room.**
