# Integration Status Registry — SALUGU 360° (Phase 18)

| Integration                             |             Status             | Notes                                                                               |
| :-------------------------------------- | :----------------------------: | :---------------------------------------------------------------------------------- |
| MongoDB Atlas (`salugu360`, strict TLS) |     ✅ **Working (Live)**      | Connected via restricted `/32` IP (`117.252.52.167/32`)                             |
| OpenStreetMap Raster Tiles (`leaflet`)  |         ✅ **Working**         | ODbL attributed, graceful list fallback on tile failure                             |
| In-App Notifications                    |         ✅ **Working**         | Owner-scoped MongoDB inbox + unread badge                                           |
| SALUGU AI SAHAYAKUDU (`kb_search_only`) |         ✅ **Working**         | Grounded KB retrieval, zero billing                                                 |
| Gemini External LLM                     |  ⏸ **Disabled / Mock-Tested**  | Optional server-side env (`AI_PROVIDER=gemini`); never called live without approval |
| Cloudinary Media Storage                |   ⏸ **Unconfigured Adapter**   | Honestly reports `local_unconfigured`; zero binaries in MongoDB                     |
| Email / SMS / WhatsApp / Web Push       |  ⏸ **Unconfigured Adapters**   | No paid gateways or credentials active                                              |
| Official Mana Salugu Anthem Assets      | ⏸ **Awaiting Owner (`KI-12`)** | Complete player & admin config ready                                                |
| Production Hosting / Domain / SSL       | ⏸ **Not Deployed (Phase 20)**  | Requires explicit owner approval                                                    |
| Automated Cloud Backups / Monitoring    | ⏸ **Documented (Phase 19–20)** | Manual `mongodump` guide ready                                                      |
