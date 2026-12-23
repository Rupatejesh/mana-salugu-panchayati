# Official Data Collection Checklist — Salugu Gram Panchayat

> **Critical Rule:** Never replace `Pending Verification` with guessed numbers. Never publish **Salugu revenue village** data (`584765`) as **Salugu Gram Panchayat** (`212197`) totals.

## P0 — Foundational Administrative Data (Before Public Launch)

| ID      | Data Item                                           | Preliminary Value (UNVERIFIED)                                                                     | Official Source to Verify                              | Verified Value | Verified Date | Status               |
| :------ | :-------------------------------------------------- | :------------------------------------------------------------------------------------------------- | :----------------------------------------------------- | :------------- | :------------ | :------------------- |
| `DC-01` | Gram Panchayat Name (EN & TE)                       | Salugu / సలుగు                                                                                     | `lgdirectory.gov.in`                                   | —              | —             | Pending Verification |
| `DC-02` | GP LGD Code                                         | `212197` (secondary aggregator)                                                                    | `lgdirectory.gov.in`, `egramswaraj.gov.in`             | —              | —             | Pending Verification |
| `DC-03` | Mandal, District, State, Pincode                    | Paderu Mandal, ASR District, AP, `531024`                                                          | `lgdirectory.gov.in`, India Post                       | —              | —             | Pending Verification |
| `DC-04` | Official Ward Count                                 | 18 (prompt) vs ~17 habitations listed                                                              | Paderu MPDO / AP State Election Commission             | —              | —             | Pending Verification |
| `DC-05` | Official Ward Names & Mapped Habitations            | Partial list: Salugu, Arlada, Bidarigaruvu, Buradapadu, Dallapalle, Edulapalem, Kakki, Lolangipadu | GP Office / eGramSwaraj                                | —              | —             | Pending Verification |
| `DC-06` | GP-Wide Census 2011 Population, HH, ST/SC, Literacy | **DO NOT USE `351` / `100 HH`** (that is Salugu village `584765` alone)                            | Census 2011 PCA summed across ALL constituent villages | —              | —             | Pending Verification |
| `DC-07` | Salugu Revenue Village (`584765`) Census 2011 Check | 351 pop (170M / 181F), 100 HH, 346 ST, 0 SC, 42.28% literacy                                       | Official Census India PCA Table                        | —              | —             | Pending Verification |

## P1 — Governance, Contacts & Transparency

| ID      | Data Item                                                                       | Official Source to Verify              | Status               |
| :------ | :------------------------------------------------------------------------------ | :------------------------------------- | :------------------- |
| `DC-08` | Current Sarpanch Name & Official Contact (with consent/public record)           | GP Notice Board / `egramswaraj.gov.in` | Pending Verification |
| `DC-09` | Current Ward Representatives (Ward 1..N)                                        | GP Office / AP SEC                     | Pending Verification |
| `DC-10` | Panchayat Secretary & Village Secretariat Staff (official role contacts)        | Paderu MPDO / Sachivalayam portal      | Pending Verification |
| `DC-11` | Emergency Helplines (108, 112, Police, Fire, PHC, Childline 1098, Women 181)    | ASR District official portal           | Pending Verification |
| `DC-12` | ITDA Paderu Official Portal & Key Office Contacts                               | `itdapaderu.com` / District Portal     | Pending Verification |
| `DC-13` | Approved GPDP, Gram Sabha Notices, Minutes & Resolutions                        | `egramswaraj.gov.in` / GP Secretary    | Pending Verification |
| `DC-14` | Verified Development Works & Financial Grants (Sanctioned vs Released vs Spent) | `egramswaraj.gov.in`, NREGA portal     | Pending Verification |
| `DC-15` | Verified GP & Ward GeoJSON Boundaries                                           | Survey of India / AP GIS / Bhuvan      | Pending Verification |

## P2 — Community, Facilities, Media & Heritage

| ID      | Data Item                                                  | Official / Community Source               | Consent Required           | Status               |
| :------ | :--------------------------------------------------------- | :---------------------------------------- | :------------------------- | :------------------- |
| `DC-16` | Schools, Residential Schools, Anganwadis                   | UDISE+ / AP Education / GP                | No (public facilities)     | Pending Verification |
| `DC-17` | PHC / Sub-Centre / CHC Locations & Timings                 | AP Health Dept / District Portal          | No                         | Pending Verification |
| `DC-18` | Drinking Water Points, Roads, Streetlights (aggregate)     | GP / RWS&S Department                     | No                         | Pending Verification |
| `DC-19` | Active Welfare Schemes (State & Central Tribal/Rural)      | Official Dept Portals / `myscheme.gov.in` | No                         | Pending Verification |
| `DC-20` | Salugu Village History, Oral Traditions, Dhimsa, Festivals | Community elders / local cultural bearers | **YES (mandatory)**        | Pending Collection   |
| `DC-21` | Authentic Photos (Hero, Wards, Agri, Culture, Facilities)  | Project owner / community photographers   | **YES (credit + consent)** | Pending Collection   |
