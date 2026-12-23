# Bilingual Search Guide — SALUGU 360°

Supports English, Telugu Unicode (`\u0C00–\u0C7F`), and curated cross-language keyword aliases in `server/src/modules/search/bilingualAliases.js`:

- `1/70` ↔ `ltr` ↔ `land` ↔ `భూమి` ↔ `భూ సంరక్షణ`
- `pesa` ↔ `పెసా` ↔ `gram sabha` ↔ `గ్రామ సభ`
- `sickle cell` ↔ `hbss` ↔ `hbsc` ↔ `సికిల్ సెల్` ↔ `అనీమియా`
- `coffee` ↔ `pepper` ↔ `millets` ↔ `కాఫీ` ↔ `మిరియాలు` ↔ `చిరుధాన్యాలు`
- `scholarship` ↔ `jnanabhumi` ↔ `nsp` ↔ `స్కాలర్‌షిప్` ↔ `హాస్టల్`
- `dhimsa` ↔ `ధింసా` ↔ `heritage` ↔ `వారసత్వం` ↔ `సంస్కృతి`
- `meeseva` ↔ `మీసేవ` ↔ `certificate` ↔ `రేషన్`

Results are ranked by exact title > partial title > summary > alias match and always display the record's verification status pill.
