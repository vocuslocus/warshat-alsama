# ورشة السما

**العبها من المتصفح:** https://vocuslocus.github.io/warshat-alsama/
لعبة أندرويد: ورشة ألعاب نارية خيالية. اللعبة كلها بـ `app/src/main/assets` (JS + WebGL)، و`MainActivity` بيعرضها.

- `js/data.js` المواد والوصفات والمهام والتطويرات. لإضافة وصفة: سطر جديد بآخر `RAW` (الترتيب مهم للحفظ).
- `js/core.js` منطق اللعب والاقتصاد. `js/sky.js` محرّك الألعاب النارية. `js/ui.js` الشاشات. `js/mini.js` مراحل الشغل بالإيد.

البناء: `gradle assembleRelease`، أو افتح المجلد بـ Android Studio.
مفتاح التوقيع مو موجود بالمستودع عن قصد. احتفظ بنسختك من `warsha.jks` و`keystore.properties`، لأن أي تحديث لازم يتوقّع بنفس المفتاح.
