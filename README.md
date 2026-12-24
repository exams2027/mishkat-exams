# منصة متابعة اختبارات مشكاة الشعلة: دليل التشغيل

المنصة منشورة على https://exams2027.github.io/mishkat-exams/ ومربوطة بمشروع Firebase باسم mishkat-exams-8157c. الأقسام 1 و2 و3 منفذة، وهي هنا للرجوع إليها. ابدأ من القسم 4.

## 1. Firebase (بحساب creatorvisual2030@gmail.com)

1. افتح https://console.firebase.google.com ثم Create a project، واسم مقترح: `mishkat-exams`.
2. من Authentication ← Sign-in method فعّل **Google**.
3. من Firestore Database أنشئ قاعدة بيانات (Production mode).
4. افتح تبويب **Rules** في Firestore، امسح الموجود، والصق محتوى ملف `firestore.rules` كاملًا، ثم Publish.
5. من Project settings ← Your apps أضف تطبيق ويب `</>`، وانسخ قيم `firebaseConfig` إلى ملف `firebase-config.js`.

قيم هذا الملف ليست كلمة سر ووجودها في GitHub طبيعي. الحماية الفعلية في قواعد Firestore، فلا تتخطَّ الخطوة 4.

## 2. GitHub (بالحساب نفسه)

1. أنشئ مستودعًا جديدًا باسم مثل `mishkat-exams`.
2. ارفع كل الملفات، ومعها مجلد `assets`، بحيث يكون `index.html` في الصفحة الأولى للمستودع.
3. من Settings ← Pages اختر Deploy from a branch ثم `main` و `/ (root)`.
4. يظهر الرابط بعد دقائق: `https://اسم-الحساب.github.io/mishkat-exams/`

## 3. ربط الاثنين

من Firebase ← Authentication ← Settings ← **Authorized domains** أضف `اسم-الحساب.github.io` بدون https. بدونها لن يعمل الدخول.

## 4. أول استخدام

1. ادخل بحساب creatorvisual2030@gmail.com، فهو مدير المنصة تلقائيًا.
2. من «الإدارة» أضف الزملاء ببريد Google وحدد لكل واحد صلاحيته وقسمه.
3. ادخل كل قسم واضغط «إضافة مواد صف كامل» والصق الجدول من Excel: المادة، المعلم، التاريخ (هجري أو ميلادي)، الفترة، الوقت.
4. راجع «موعد كل خطوة بالأيام» في الإدارة؛ القيم الموجودة مقترحة وعليها تُحسب المواد المتأخرة.

## الصلاحيات

| الصلاحية | ماذا يستطيع |
|---|---|
| مدير المنصة | كل شيء: المواد والأعضاء والإعدادات والاعتماد |
| يعتمد الخطوات | اعتماد الخطوات والتراجع عنها في قسمه فقط |
| مشاهدة فقط | الاطلاع وشاشة العرض |

لا يرى أحد بيانات المنصة قبل أن يدخل ببريد مضاف.
