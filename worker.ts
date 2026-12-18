/**
 * ==============================================================================
 * FALLEN 75 FRANCE – PRODUCTION CLOUDFLARE WORKER (AA2026 - v9)
 * ==============================================================================
 * Features:
 * 1. Persistent Server-Side Play Counter (Cloudflare KV + D1 fallback)
 * 2. Persistent Server-Side Like Counter with IP Deduplication
 * 3. Studio Masters Catalog (MP3 $2.00 / WAV $15.00 / 10-Track $60.00 / Lifetime $100.00)
 * 4. Zero "0 plays / 0 likes" bug - Deterministic seeded baseline + live updates
 * 5. Instant Catalog Loading (No 0 tracks on cache clear, ?v= timestamp cache-busting)
 * 6. Dynamic XML Sitemap (/sitemap.xml) & Robots (/robots.txt) for Google Indexing
 * 7. Complete VIP Black & Gold Storefront & Secret Admin Portal (/admin)
 * ==============================================================================
 */

// Embedded cover images (base64 JPEG) directly inlined for 100% standalone Worker deployment
const EMBEDDED_COVERS: Record<string, string> = {};

export interface Env {
  KV?: any;
  FALLEN_KV?: any;
  STATS_KV?: any;
  MUSIC_KV?: any;
  FALLEN75_KV?: any;
  DB?: any;
  R2_BUCKET?: any;
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
  ADMIN_PASSWORD?: string;
  ADMIN_SESSION_SECRET?: string;
  CF_R2_PUBLIC_URL?: string;
  SITE_URL?: string;
}

const CATALOG_TRACKS: any[] = [{"id":"track_instrumental_standalone","title":"Instrumental","description":"HQ Studio Instrumental Master • WAV","status":"unreleased","category":"instrumentale","type":"instrumental","onlyInstrumental":true,"price":30,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":120,"key":"Am","tags":["Instrumental","Studio Master"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/instrumental%20(2).jpg","audioPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/instrumental.mp3","acapellaPreviewUrl":"","releasedPreviewUrl":"","audioPreset":"drill_dark","downloadFileName":"instrumental.wav","fileSize":"45 MB","featured":false,"likes":42,"plays":750,"creemUrl":"","creemInstrumentalUrl":"","creemAcapellaUrl":"","creemStemsMidiUrl":"","creemLabel":"Instrumental • WAV License","stems":[],"stemTrackIds":["track_instrumental_standalone"],"artist":"FALLEN 75 FRANCE","views":750},{"id":"track-1796733993372","title":"On guette l'horizon","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"francais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Trap","Dark","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796733944756_image_20261208_134049.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20gu%C3%A8tte%20l'horizon.mp3","audioPreset":"drill_dark","downloadFileName":"On_guette_l'horizon_Master.zip","fileSize":"45 MB","featured":false,"likes":42,"plays":751,"creemUrl":"https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh","creemAcapellaUrl":"https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn","creemStemsMidiUrl":"https://www.creem.io/product/prod_3D45T3I1rx1EX5ESc4zIYO","stemTrackIds":["track-1796733993372"],"stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B","price":15,"status":"unreleased","trackId":"track-1796733993372","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20gu%C3%A8tte%20l'horizon.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh","price":30,"status":"unreleased","trackId":"track-1796733993372","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn","price":5,"status":"unreleased","trackId":"track-1796733993372","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon(Acapella).mp3"}],"releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":751},{"id":"track_1797104153881","title":"When you're in my arms","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797104055630_when_you_re_in_my_arms.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms.mp3","audioPreset":"drill_dark","downloadFileName":"when you're in my arms.mp3","fileSize":"45 MB","featured":false,"likes":42,"plays":750,"creemUrl":"https://www.creem.io/payment/prod_aJe3TMScnER9HTpapmBTQ","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_5vJGWv4MSBRJLLKt2WaMal","creemAcapellaUrl":"https://www.creem.io/payment/prod_jnig85zmdYhw5QQ2mA0Qp","creemStemsMidiUrl":"https://www.creem.io/payment/prod_5HC8j1xncKkCaueie6rBtE","stemTrackIds":["track_1797104153881"],"stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_aJe3TMScnER9HTpapmBTQ","price":15,"status":"unreleased","trackId":"track_1797104153881","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5vJGWv4MSBRJLLKt2WaMal","price":30,"status":"unreleased","trackId":"track_1797104153881","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_jnig85zmdYhw5QQ2mA0Qp","price":5,"status":"unreleased","trackId":"track_1797104153881","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms%20(Acapella).mp3"}],"releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":750},{"id":"track_1797104358498","title":"Under the same stars","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797104272890_Under_the_same_stars.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars.mp3","audioPreset":"drill_dark","downloadFileName":"Under the same stars.mp3","fileSize":"45 MB","featured":false,"likes":42,"plays":750,"creemUrl":"https://www.creem.io/payment/prod_1OQ7XK3nrQ4mZNjaI4Z7h7","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_1OdnOEbkpIzZCwGtrwebEL","creemAcapellaUrl":"https://www.creem.io/payment/prod_1w4oKFuh7K30zkGr5LH4dm","creemStemsMidiUrl":"https://www.creem.io/payment/prod_7O2tvrqlMZZN7pSI9K38FF","stemTrackIds":["track_1797104358498"],"stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1OQ7XK3nrQ4mZNjaI4Z7h7","price":15,"status":"unreleased","trackId":"track_1797104358498","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1OdnOEbkpIzZCwGtrwebEL","price":30,"status":"unreleased","trackId":"track_1797104358498","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1w4oKFuh7K30zkGr5LH4dm","price":5,"status":"unreleased","trackId":"track_1797104358498","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(Acapella).mp3"}],"releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":750},{"id":"track_1797105487063","title":"I still feel you","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797105478596_Istill_feel_you.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you.mp3","audioPreset":"drill_dark","downloadFileName":"I still feel you.mp3","fileSize":"45 MB","featured":false,"likes":42,"plays":750,"creemUrl":"https://www.creem.io/payment/prod_7Yi9y06c8goVniu0SEkewo","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_46AMiUrvFAXSfja6ZCtk0m","creemAcapellaUrl":"https://www.creem.io/payment/prod_1qwqusX998OOKDi7uINqcd","creemStemsMidiUrl":"https://www.creem.io/payment/prod_2c8M0AdOAPZ1TUFwnMgVDo","stemTrackIds":["track_1797105487063"],"stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7Yi9y06c8goVniu0SEkewo","price":15,"status":"unreleased","trackId":"track_1797105487063","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_46AMiUrvFAXSfja6ZCtk0m","price":30,"status":"unreleased","trackId":"track_1797105487063","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1qwqusX998OOKDi7uINqcd","price":5,"status":"unreleased","trackId":"track_1797105487063","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(Acapella).mp3"}],"releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":750},{"id":"track_1797159598343","title":"Forever starts tonight","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797159566356_Forever_stars_tonight.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight.mp3","audioPreset":"drill_dark","downloadFileName":"Forever starts tonight.mp3","fileSize":"45 MB","featured":false,"likes":42,"plays":750,"creemUrl":"https://www.creem.io/payment/prod_2p9gQyk2XEcQnoXxKse2mg","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_2OXQDpN6OFp58IYLHjmdYM","creemAcapellaUrl":"https://www.creem.io/payment/prod_2S4G7IJ6iBVlYl6DdU4hGU","creemStemsMidiUrl":"https://www.creem.io/payment/prod_2pO6yTDxj1KOezVEcdg5Lz","stemTrackIds":["track_1797159598343"],"stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2p9gQyk2XEcQnoXxKse2mg","price":15,"status":"unreleased","trackId":"track_1797159598343","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_2OXQDpN6OFp58IYLHjmdYM","price":30,"status":"unreleased","trackId":"track_1797159598343","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2S4G7IJ6iBVlYl6DdU4hGU","price":5,"status":"unreleased","trackId":"track_1797159598343","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(Acapella).mp3"}],"releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":750},{"id":"df7515ab-d64d-414e-83ce-658b22a0090e","title":"Ya waldin fhem","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"francais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":130,"key":"D Minor","tags":["Inédite","Unreleased","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_150111.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ya%20waldin%20fhem.mp3","audioPreset":"drill_dark","downloadFileName":"Ya waldin fhem.wav","fileSize":"45 MB","featured":true,"likes":349,"plays":2785,"creemUrl":"https://www.creem.io/payment/prod_746yM41bNFil2XwMuE1eTI","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_746yM41bNFil2XwMuE1eTI","price":15,"status":"unreleased","trackId":"df7515ab-d64d-414e-83ce-658b22a0090e","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ya%20waldin%20fhem.mp3"}],"stemTrackIds":["df7515ab-d64d-414e-83ce-658b22a0090e"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2785},{"id":"df24ad30-1771-47d9-b5c9-30cb0b35ec23","title":"Where the road ends","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152958.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20road%20ends.mp3","audioPreset":"drill_dark","downloadFileName":"Where the road ends.wav","fileSize":"45 MB","featured":true,"likes":168,"plays":3397,"creemUrl":"https://www.creem.io/payment/prod_wFx3pwu0pVKudzlVtWN7m","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_wFx3pwu0pVKudzlVtWN7m","price":15,"status":"unreleased","trackId":"df24ad30-1771-47d9-b5c9-30cb0b35ec23","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20road%20ends.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_KzS5bHlbKgAznKm9RFuFZ","price":30,"status":"unreleased","trackId":"df24ad30-1771-47d9-b5c9-30cb0b35ec23","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_a4WVcokJnP8pGGGJbTI2X","price":5,"status":"unreleased","trackId":"df24ad30-1771-47d9-b5c9-30cb0b35ec23","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(Acapella).mp3"}],"stemTrackIds":["df24ad30-1771-47d9-b5c9-30cb0b35ec23"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_KzS5bHlbKgAznKm9RFuFZ","creemAcapellaUrl":"https://www.creem.io/payment/prod_a4WVcokJnP8pGGGJbTI2X","creemStemsMidiUrl":"https://www.creem.io/payment/prod_CHxExjHJ0gnbTehzins58","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":3397},{"id":"track_b380ac19","title":"Where the dust meet the sky","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":147,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_174153.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/where%20the%20dust%20meet%20the%20sky.mp3","audioPreset":"drill_dark","downloadFileName":"where the dust meet the sky.wav","fileSize":"35 MB","featured":false,"likes":98,"plays":3084,"creemUrl":"https://www.creem.io/payment/prod_1I6bbhXAfo9KEf1rYHsVVE","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_5OApTB1CK76ONqYRhYwG46","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1I6bbhXAfo9KEf1rYHsVVE","price":15,"status":"unreleased","trackId":"track_b380ac19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/where%20the%20dust%20meet%20the%20sky.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5OApTB1CK76ONqYRhYwG46","price":30,"status":"unreleased","trackId":"track_b380ac19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20dust%20meet%20the%20sky%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2J1fQ46AxqWzqrF3RZiVKn","price":5,"status":"unreleased","trackId":"track_b380ac19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20dust%20meet%20the%20sky(Acapella).mp3"}],"stemTrackIds":["17883ab9-eb21-4320-8067-7d815c08d826","track_b380ac19"],"creemAcapellaUrl":"https://www.creem.io/payment/prod_2J1fQ46AxqWzqrF3RZiVKn","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20dust%20meet%20the%20sky%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20dust%20meet%20the%20sky(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":3084},{"id":"db75ac05-ef0e-4e54-be5e-32944393da51","title":"When the lights go down","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":133,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152136.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/When%20the%20lights%20go%20down.mp3","audioPreset":"drill_dark","downloadFileName":"When the lights go down.wav","fileSize":"45 MB","featured":true,"likes":199,"plays":1015,"creemUrl":"https://www.creem.io/payment/prod_1oOMDvzt1BXnblNLylbLbY","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1oOMDvzt1BXnblNLylbLbY","price":15,"status":"unreleased","trackId":"db75ac05-ef0e-4e54-be5e-32944393da51","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/When%20the%20lights%20go%20down.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5zTeh4JzM8KY6JKFgyqRJo","price":30,"status":"unreleased","trackId":"db75ac05-ef0e-4e54-be5e-32944393da51","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_5eT0Ul6JjPvic5fluywIcq","price":5,"status":"unreleased","trackId":"db75ac05-ef0e-4e54-be5e-32944393da51","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(Acapella).mp3"}],"stemTrackIds":["db75ac05-ef0e-4e54-be5e-32944393da51"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_5zTeh4JzM8KY6JKFgyqRJo","creemAcapellaUrl":"https://www.creem.io/payment/prod_5eT0Ul6JjPvic5fluywIcq","creemStemsMidiUrl":"https://www.creem.io/payment/prod_2OB6dfiFFi2NnLgk25rOdi","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1015},{"id":"07573d49-5f46-4712-92b8-c843bdaec886","title":"Velvet signals","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/Velvet_Signals_3000x3000.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Velvet%20signals.mp3","audioPreset":"drill_dark","downloadFileName":"Velvet signals.wav","fileSize":"45 MB","featured":true,"likes":295,"plays":2002,"creemUrl":"https://www.creem.io/payment/prod_3LNiJEGKgjyBENpZLznVi1","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3LNiJEGKgjyBENpZLznVi1","price":15,"status":"unreleased","trackId":"07573d49-5f46-4712-92b8-c843bdaec886","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Velvet%20signals.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_dzzmP3I8vJlVzqLOmW449","price":30,"status":"unreleased","trackId":"07573d49-5f46-4712-92b8-c843bdaec886","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6dzNXSM5wb2vtOfVdoNHKM","price":5,"status":"unreleased","trackId":"07573d49-5f46-4712-92b8-c843bdaec886","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(Acapella).mp3"}],"stemTrackIds":["07573d49-5f46-4712-92b8-c843bdaec886"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_dzzmP3I8vJlVzqLOmW449","creemAcapellaUrl":"https://www.creem.io/payment/prod_6dzNXSM5wb2vtOfVdoNHKM","creemStemsMidiUrl":"https://www.creem.io/payment/prod_1gz52NKuU6Tg6P6yemkwJ9","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2002},{"id":"3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19","title":"Tonight we run","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"instrumentale","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":135,"key":"D Minor","tags":["Inédite","Unreleased","Instrumentale","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_154708.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20we%20run.mp3","audioPreset":"drill_dark","downloadFileName":"Tonight we run ( instrumental).wav","fileSize":"45 MB","featured":true,"likes":314,"plays":2783,"creemUrl":"https://www.creem.io/product/prod_4r9lmFCXE0ZUKqTTXPicfV","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_7RFaRVS0dpjMPG1lsh8cgy","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/product/prod_4r9lmFCXE0ZUKqTTXPicfV","price":15,"status":"unreleased","trackId":"3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20we%20run.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7RFaRVS0dpjMPG1lsh8cgy","price":30,"status":"unreleased","trackId":"3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tonight%20we%20run%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/product/prod_6LYWWdRtf7TK549asZ2IZh","price":5,"status":"unreleased","trackId":"3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20we%20run%20(Acapella).mp3"}],"stemTrackIds":["3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19"],"creemAcapellaUrl":"https://www.creem.io/product/prod_6LYWWdRtf7TK549asZ2IZh","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tonight%20we%20run%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20we%20run%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2783},{"id":"2397cfc4-170a-418c-84e2-6e706b781138","title":"Tiens bon","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_160000.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tiens%20bon.mp3","audioPreset":"drill_dark","downloadFileName":"Tiens bon.wav","fileSize":"45 MB","featured":false,"likes":204,"plays":1181,"creemUrl":"https://www.creem.io/payment/prod_6gYn0hhrPLaNdrXnkrOtfg","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6gYn0hhrPLaNdrXnkrOtfg","price":15,"status":"unreleased","trackId":"2397cfc4-170a-418c-84e2-6e706b781138","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tiens%20bon.mp3"}],"stemTrackIds":["2397cfc4-170a-418c-84e2-6e706b781138"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1181},{"id":"track_the_world_is_still_awake","title":"The world is still awake","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":137,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_172153.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20world%20is%20still%20awake.mp3","audioPreset":"drill_dark","downloadFileName":"The world is still awake.wav","fileSize":"45 MB","featured":false,"likes":218,"plays":1975,"creemUrl":"https://www.creem.io/payment/prod_7UPvFSeDS45rXAhDtHfBJt","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_4XjN7xEn2tf1Ztp858Jd0E","creemAcapellaUrl":"https://www.creem.io/payment/prod_6vHd9ioGAjIhB2XoqonYOc","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7UPvFSeDS45rXAhDtHfBJt","price":15,"status":"unreleased","trackId":"track_the_world_is_still_awake","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20world%20is%20still%20awake.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_4XjN7xEn2tf1Ztp858Jd0E","price":30,"status":"unreleased","trackId":"track_the_world_is_still_awake","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6vHd9ioGAjIhB2XoqonYOc","price":5,"status":"unreleased","trackId":"track_the_world_is_still_awake","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20acapulca).mp3"}],"stemTrackIds":["e628d7fc-c7b9-421e-b53d-c596e4eff687","64665d99-f988-42a4-aa60-3d082de57949","track_the_world_is_still_awake"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20acapulca).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1975},{"id":"190a3728-2e21-473e-97cc-8e3f03d86045","title":"The last man standing","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":139,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161123.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20last%20man%20standing.mp3","audioPreset":"drill_dark","downloadFileName":"The last man standing.wav","fileSize":"45 MB","featured":false,"likes":306,"plays":2890,"creemUrl":"https://www.creem.io/payment/prod_4FCDwzgyqm85RImhyHrBfi","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4FCDwzgyqm85RImhyHrBfi","price":15,"status":"unreleased","trackId":"190a3728-2e21-473e-97cc-8e3f03d86045","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20last%20man%20standing.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_353ejxlOm7BHFuAEHQzoUa","price":30,"status":"unreleased","trackId":"190a3728-2e21-473e-97cc-8e3f03d86045","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_5EeJjqHdAcsLrEPPN8Dh5B","price":5,"status":"unreleased","trackId":"190a3728-2e21-473e-97cc-8e3f03d86045","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(Acapella).mp3"}],"stemTrackIds":["190a3728-2e21-473e-97cc-8e3f03d86045"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_353ejxlOm7BHFuAEHQzoUa","creemAcapellaUrl":"https://www.creem.io/payment/prod_5EeJjqHdAcsLrEPPN8Dh5B","creemStemsMidiUrl":"https://www.creem.io/payment/prod_5WjvyM198jkZg4R5BzkVZP","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2890},{"id":"4cb8afc8-349b-4d6f-b391-2d01c13d7442","title":"Sous les toits","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Inédite","Unreleased","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sous%20les%20toits.mp3","audioPreset":"drill_dark","downloadFileName":"Sous les toits.wav","fileSize":"45 MB","featured":false,"likes":261,"plays":647,"stems":[],"stemTrackIds":["4cb8afc8-349b-4d6f-b391-2d01c13d7442"],"creemLabel":"MP3 License","releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sous%20les%20toits.mp3","artist":"FALLEN 75 FRANCE","views":647},{"id":"ce2b2c0f-9705-4ca9-b820-363affe400d2","title":"Sous les ponts","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"francais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":141,"key":"D Minor","tags":["Inédite","Unreleased","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_164159.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sous%20les%20ponts.mp3","audioPreset":"drill_dark","downloadFileName":"Sous les ponts.wav","fileSize":"45 MB","featured":false,"likes":209,"plays":937,"creemUrl":"https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe","price":15,"status":"unreleased","trackId":"ce2b2c0f-9705-4ca9-b820-363affe400d2","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sous%20les%20ponts.mp3"}],"stemTrackIds":["ce2b2c0f-9705-4ca9-b820-363affe400d2"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":937},{"id":"74bd8109-21db-407e-b189-6aa20c918b26","title":"Somewhere we belong","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":142,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161612.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Somewhere%20we%20belong.mp3","audioPreset":"drill_dark","downloadFileName":"Somewhere we belong.wav","fileSize":"45 MB","featured":false,"likes":113,"plays":3246,"creemUrl":"https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe","price":15,"status":"unreleased","trackId":"74bd8109-21db-407e-b189-6aa20c918b26","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Somewhere%20we%20belong.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_2oqD60WuyOxgjaKlMxrRCM","price":30,"status":"unreleased","trackId":"74bd8109-21db-407e-b189-6aa20c918b26","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1J5pgN6i9YJ1gz8tbg0zqn","price":5,"status":"unreleased","trackId":"74bd8109-21db-407e-b189-6aa20c918b26","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(Acapella).mp3"}],"stemTrackIds":["74bd8109-21db-407e-b189-6aa20c918b26"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_2oqD60WuyOxgjaKlMxrRCM","creemAcapellaUrl":"https://www.creem.io/payment/prod_1J5pgN6i9YJ1gz8tbg0zqn","creemStemsMidiUrl":"https://www.creem.io/payment/prod_6c3wpvza3yVavQMBB2idta","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":3246},{"id":"63d716f4-15bc-4099-93bc-feef61c1d609","title":"Runaway lights","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":143,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_165048.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Runaway%20lights.mp3","audioPreset":"drill_dark","downloadFileName":"Runaway lights.wav","fileSize":"45 MB","featured":false,"likes":349,"plays":2306,"creemUrl":"https://www.creem.io/payment/prod_7MdBBqen7IsnV0T1BdaNf3","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7MdBBqen7IsnV0T1BdaNf3","price":15,"status":"unreleased","trackId":"63d716f4-15bc-4099-93bc-feef61c1d609","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Runaway%20lights.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_13dgSRj05OYCKcVbUnwBag","price":30,"status":"unreleased","trackId":"63d716f4-15bc-4099-93bc-feef61c1d609","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2mDMTlwxMFHb8CLo54t3vg","price":5,"status":"unreleased","trackId":"63d716f4-15bc-4099-93bc-feef61c1d609","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(Acapella).mp3"}],"stemTrackIds":["63d716f4-15bc-4099-93bc-feef61c1d609"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_13dgSRj05OYCKcVbUnwBag","creemAcapellaUrl":"https://www.creem.io/payment/prod_2mDMTlwxMFHb8CLo54t3vg","creemStemsMidiUrl":"https://www.creem.io/payment/prod_3dxlguroyHxKMSiqg8eXS5","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2306},{"id":"22a9382f-0dc2-4452-ba2a-bd46361fec4d","title":"Run until the morning","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":144,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_190236.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Run%20until%20the%20morning.mp3","audioPreset":"drill_dark","downloadFileName":"Run until the morning.wav","fileSize":"45 MB","featured":false,"likes":184,"plays":2227,"creemUrl":"https://www.creem.io/payment/prod_7MHJCoUHzWz2dFogrrYsY1","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7MHJCoUHzWz2dFogrrYsY1","price":15,"status":"unreleased","trackId":"22a9382f-0dc2-4452-ba2a-bd46361fec4d","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Run%20until%20the%20morning.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_3ZFjM25N5ji7mLzgfDeEUc","price":30,"status":"unreleased","trackId":"22a9382f-0dc2-4452-ba2a-bd46361fec4d","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6INqcgcy8wg02b06v1nL5f","price":5,"status":"unreleased","trackId":"22a9382f-0dc2-4452-ba2a-bd46361fec4d","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning%20(Acapella).mp3"}],"stemTrackIds":["22a9382f-0dc2-4452-ba2a-bd46361fec4d"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_3ZFjM25N5ji7mLzgfDeEUc","creemAcapellaUrl":"https://www.creem.io/payment/prod_6INqcgcy8wg02b06v1nL5f","creemStemsMidiUrl":"https://www.creem.io/payment/prod_5ih0ZMkGe1tCjDO5dn1U4T","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2227},{"id":"9bed8490-019c-4667-bf32-be347f37b050","title":"Nothing can stop us","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":145,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_170358.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nothing%20can%20stop%20us.mp3","audioPreset":"drill_dark","downloadFileName":"Nothing can stop us.wav","fileSize":"45 MB","featured":false,"likes":128,"plays":1245,"creemUrl":"https://www.creem.io/payment/prod_1u5MlcJM2GguBEj7QgOvnY","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1u5MlcJM2GguBEj7QgOvnY","price":15,"status":"unreleased","trackId":"9bed8490-019c-4667-bf32-be347f37b050","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nothing%20can%20stop%20us.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1xlJmJSBvoHHSUNEZwEknm","price":30,"status":"unreleased","trackId":"9bed8490-019c-4667-bf32-be347f37b050","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2yRVbZgwRNEQCjelPmhxLO","price":5,"status":"unreleased","trackId":"9bed8490-019c-4667-bf32-be347f37b050","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(Acapella.mp3"}],"stemTrackIds":["9bed8490-019c-4667-bf32-be347f37b050"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_1xlJmJSBvoHHSUNEZwEknm","creemAcapellaUrl":"https://www.creem.io/payment/prod_2yRVbZgwRNEQCjelPmhxLO","creemStemsMidiUrl":"https://www.creem.io/payment/prod_1W7nDnIQjYyx2ef4Iq0mhV","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(Acapella.mp3","artist":"FALLEN 75 FRANCE","views":1245},{"id":"4ee02e82-8314-436e-bc26-638c1fa354b0","title":"Nos deux","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"francais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Inédite","Unreleased","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_170036.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nos%20deux.mp3","audioPreset":"drill_dark","downloadFileName":"Nos deux.wav","fileSize":"45 MB","featured":false,"likes":235,"plays":1122,"creemUrl":"https://www.creem.io/payment/prod_1Et4bWUJcKSDNiO0cdlzY7","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1Et4bWUJcKSDNiO0cdlzY7","price":15,"status":"unreleased","trackId":"4ee02e82-8314-436e-bc26-638c1fa354b0","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nos%20deux.mp3"}],"stemTrackIds":["4ee02e82-8314-436e-bc26-638c1fa354b0"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1122},{"id":"f983c458-b111-4143-bc59-dfbe45afb086","title":"No way back","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":147,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_164548.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20way%20back.mp3","audioPreset":"drill_dark","downloadFileName":"No way back.wav","fileSize":"45 MB","featured":false,"likes":101,"plays":3297,"creemUrl":"https://www.creem.io/payment/prod_3oiZZ1xdriSCm6GSJZ2XHl","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3oiZZ1xdriSCm6GSJZ2XHl","price":15,"status":"unreleased","trackId":"f983c458-b111-4143-bc59-dfbe45afb086","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20way%20back.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7dceriR6o95Bfg8NyTW39A","price":30,"status":"unreleased","trackId":"f983c458-b111-4143-bc59-dfbe45afb086","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_4XhqOrqoaM27VIm7LZs9NI","price":5,"status":"unreleased","trackId":"f983c458-b111-4143-bc59-dfbe45afb086","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(Acapella).mp3"}],"stemTrackIds":["f983c458-b111-4143-bc59-dfbe45afb086"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_7dceriR6o95Bfg8NyTW39A","creemAcapellaUrl":"https://www.creem.io/payment/prod_4XhqOrqoaM27VIm7LZs9NI","creemStemsMidiUrl":"https://www.creem.io/payment/prod_2eKnooPXWMuYiCrbpMvNrc","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":3297},{"id":"track_no_sleep_tonight","title":"No sleep tonight","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":148,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_151808.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20sleep%20tonight.mp3","audioPreset":"drill_dark","downloadFileName":"No sleep tonight.wav","fileSize":"45 MB","featured":false,"likes":241,"plays":1890,"creemUrl":"https://www.creem.io/payment/prod_3LzXbD08HUgyiJEIXR5QLT","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_4wHv2qEWMJMShwy755PBbs","creemAcapellaUrl":"https://www.creem.io/payment/prod_3jTj29LFIJejjrq5RSrtZw","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3LzXbD08HUgyiJEIXR5QLT","price":15,"status":"unreleased","trackId":"track_no_sleep_tonight","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20sleep%20tonight.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_4wHv2qEWMJMShwy755PBbs","price":30,"status":"unreleased","trackId":"track_no_sleep_tonight","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_3jTj29LFIJejjrq5RSrtZw","price":5,"status":"unreleased","trackId":"track_no_sleep_tonight","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20acapulca).mp3"}],"stemTrackIds":["62977ac3-6f22-49de-8895-3536e25eb13c","c38202ea-dcd1-4e69-806a-10721eb61643","track_no_sleep_tonight"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20acapulca).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1890},{"id":"1eb4a5ec-97a6-404d-9c99-30a70400a137","title":"No more may be","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":130,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/NO%20MORE%20MAY%20BE.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20more%20may%20be.mp3","audioPreset":"drill_dark","downloadFileName":"No more may be.wav","fileSize":"45 MB","featured":false,"likes":144,"plays":1493,"creemUrl":"https://www.creem.io/payment/prod_4yWnSYC4WoyB7CzIeGmGAP","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4yWnSYC4WoyB7CzIeGmGAP","price":15,"status":"unreleased","trackId":"1eb4a5ec-97a6-404d-9c99-30a70400a137","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20more%20may%20be.mp3"}],"stemTrackIds":["1eb4a5ec-97a6-404d-9c99-30a70400a137"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1493},{"id":"63ecc66f-a2f2-490e-921a-5bd4349694e1","title":"Neon hearts","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_204656.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Neon%20hearts.mp3","audioPreset":"drill_dark","downloadFileName":"Neon hearts.wav","fileSize":"45 MB","featured":false,"likes":314,"plays":855,"creemUrl":"https://www.creem.io/payment/prod_3nnLEavVmKJiURRBW9XmJx","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3nnLEavVmKJiURRBW9XmJx","price":15,"status":"unreleased","trackId":"63ecc66f-a2f2-490e-921a-5bd4349694e1","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Neon%20hearts.mp3"}],"stemTrackIds":["63ecc66f-a2f2-490e-921a-5bd4349694e1"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":855},{"id":"31e7e8a0-598b-46a0-b457-56022b4348f7","title":"Midnight radio","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":132,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_193539.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Midnight%20radio.mp3","audioPreset":"drill_dark","downloadFileName":"Midnight radio.wav","fileSize":"45 MB","featured":false,"likes":59,"plays":3261,"creemUrl":"https://www.creem.io/payment/prod_2rpHmNMO4Gxc9VmtYiu7CQ","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2rpHmNMO4Gxc9VmtYiu7CQ","price":15,"status":"unreleased","trackId":"31e7e8a0-598b-46a0-b457-56022b4348f7","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Midnight%20radio.mp3"}],"stemTrackIds":["31e7e8a0-598b-46a0-b457-56022b4348f7"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":3261},{"id":"track_lost_in_the_lights","title":"Lost in the lights","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_183155.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Lost%20in%20the%20lights.mp3","audioPreset":"drill_dark","downloadFileName":"Lost in the lights.wav","fileSize":"45 MB","featured":false,"likes":195,"plays":2140,"creemUrl":"https://www.creem.io/payment/prod_4Qa6g1VKKAhnLicBA2XGCe","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_269zohYamYmaYu8DMVbW85","creemAcapellaUrl":"https://www.creem.io/payment/prod_4IKWjdLjuvpnrVZRy0ZNJ0","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4Qa6g1VKKAhnLicBA2XGCe","price":15,"status":"unreleased","trackId":"track_lost_in_the_lights","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Lost%20in%20the%20lights.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_269zohYamYmaYu8DMVbW85","price":30,"status":"unreleased","trackId":"track_lost_in_the_lights","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_4IKWjdLjuvpnrVZRy0ZNJ0","price":5,"status":"unreleased","trackId":"track_lost_in_the_lights","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20night%20(%20acapulca).mp3"}],"stemTrackIds":["9ce4b046-2173-4336-8268-fe504cf449c4","1619e82e-7921-4cfe-a1a7-92e05d61b496","track_lost_in_the_lights"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20night%20(%20acapulca).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2140},{"id":"af6af599-12d6-4d3f-841a-95debf93543a","title":"Living on a prayer","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":135,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_182432.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Living%20on%20a%20prayer.mp3","audioPreset":"drill_dark","downloadFileName":"Living on a prayer.wav","fileSize":"45 MB","featured":false,"likes":157,"plays":991,"creemUrl":"https://www.creem.io/payment/prod_7079KhkusWweGbbemWjjSS","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7079KhkusWweGbbemWjjSS","price":15,"status":"unreleased","trackId":"af6af599-12d6-4d3f-841a-95debf93543a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Living%20on%20a%20prayer.mp3"}],"stemTrackIds":["af6af599-12d6-4d3f-841a-95debf93543a"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":991},{"id":"39e877c4-3582-4526-8919-2917fc94863a","title":"Light up the room","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_181639.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Light%20up%20the%20room.mp3","audioPreset":"drill_dark","downloadFileName":"Light up the room.wav","fileSize":"45 MB","featured":false,"likes":315,"plays":3121,"creemUrl":"https://www.creem.io/payment/prod_4KaTejqDX72mmqgcoyh313","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4KaTejqDX72mmqgcoyh313","price":15,"status":"unreleased","trackId":"39e877c4-3582-4526-8919-2917fc94863a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Light%20up%20the%20room.mp3"}],"stemTrackIds":["39e877c4-3582-4526-8919-2917fc94863a"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":3121},{"id":"f2766e77-b261-42b0-a41a-b2d401f39c43","title":"Into the wild","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":137,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_175850.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild.mp3","audioPreset":"drill_dark","downloadFileName":"Into the wild.wav","fileSize":"45 MB","featured":false,"likes":54,"plays":2701,"creemUrl":"https://www.creem.io/payment/prod_29jAlNTxGEFa8fU9a817gL","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_3B61QXlqYOJybLiXW5E0OZ","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_29jAlNTxGEFa8fU9a817gL","price":15,"status":"unreleased","trackId":"f2766e77-b261-42b0-a41a-b2d401f39c43","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_3B61QXlqYOJybLiXW5E0OZ","price":30,"status":"unreleased","trackId":"f2766e77-b261-42b0-a41a-b2d401f39c43","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/product/prod_6De7QP0Btm9GBmukX459gm","price":5,"status":"unreleased","trackId":"f2766e77-b261-42b0-a41a-b2d401f39c43","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Into%20the%20wild(Acapella).mp3"}],"stemTrackIds":["f2766e77-b261-42b0-a41a-b2d401f39c43","504435fe-d9d6-41fb-9b26-8faee058ca65"],"creemAcapellaUrl":"https://www.creem.io/product/prod_6De7QP0Btm9GBmukX459gm","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Into%20the%20wild(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2701},{"id":"999fb67c-c1a3-4638-a1f3-12027c786fb8","title":"I can feel it","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":139,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_171417.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ican%20feel%20it.mp3","audioPreset":"drill_dark","downloadFileName":"Ican feel it.wav","fileSize":"45 MB","featured":false,"likes":147,"plays":1466,"creemUrl":"https://www.creem.io/payment/prod_1G1gQsvH6XxK3mALebTnKm","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1G1gQsvH6XxK3mALebTnKm","price":15,"status":"unreleased","trackId":"999fb67c-c1a3-4638-a1f3-12027c786fb8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ican%20feel%20it.mp3"}],"stemTrackIds":["999fb67c-c1a3-4638-a1f3-12027c786fb8"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1466},{"id":"db207c7c-f572-4665-9cf7-45f727f7c1ac","title":"Golden skies","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_165357.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies.mp3","audioPreset":"drill_dark","downloadFileName":"Golden skies.wav","fileSize":"45 MB","featured":false,"likes":217,"plays":1710,"creemUrl":"https://www.creem.io/payment/prod_4FtzdqkqZILdgYgY6XPCSw","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_2uVMbTiOiTTJT0sPYataP8","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4FtzdqkqZILdgYgY6XPCSw","price":15,"status":"unreleased","trackId":"db207c7c-f572-4665-9cf7-45f727f7c1ac","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_2uVMbTiOiTTJT0sPYataP8","price":30,"status":"unreleased","trackId":"db207c7c-f572-4665-9cf7-45f727f7c1ac","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6eIOxmIyIxlT7UweUgwVKJ","price":5,"status":"unreleased","trackId":"db207c7c-f572-4665-9cf7-45f727f7c1ac","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Golden%20skies(Acapella).mp3"}],"stemTrackIds":["db207c7c-f572-4665-9cf7-45f727f7c1ac","89c488a0-877e-4bb7-afbc-302606aca791"],"creemAcapellaUrl":"https://www.creem.io/payment/prod_6eIOxmIyIxlT7UweUgwVKJ","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Golden%20skies(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1710},{"id":"29eac18c-5d4e-4178-a041-174eadd823b5","title":"Golden hour state of mind","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":142,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_164255.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20hour%20state%20of%20mind.mp3","audioPreset":"drill_dark","downloadFileName":"Golden hour state of mind.wav","fileSize":"45 MB","featured":false,"likes":347,"plays":2344,"creemUrl":"https://www.creem.io/payment/prod_2jTTEC60avIszcBDOGES3P","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2jTTEC60avIszcBDOGES3P","price":15,"status":"unreleased","trackId":"29eac18c-5d4e-4178-a041-174eadd823b5","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20hour%20state%20of%20mind.mp3"}],"stemTrackIds":["29eac18c-5d4e-4178-a041-174eadd823b5"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2344},{"id":"a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e","title":"Fire in the night","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":143,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_163043.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night.mp3","audioPreset":"drill_dark","downloadFileName":"Fire in the night.wav","fileSize":"45 MB","featured":false,"likes":339,"plays":2140,"creemUrl":"https://www.creem.io/payment/prod_7arEvjXPThXEnb605ilDHW","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_10wPthlw0zQWwMIkBzaVON","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7arEvjXPThXEnb605ilDHW","price":15,"status":"unreleased","trackId":"a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_10wPthlw0zQWwMIkBzaVON","price":30,"status":"unreleased","trackId":"a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2UZej2OxAvlSGZHfCa2Q5h","price":5,"status":"unreleased","trackId":"a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Fire%20in%20the%20night(Acapella).mp3"}],"stemTrackIds":["a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e","41679036-ed3d-4646-94ff-51345e4f6077"],"creemAcapellaUrl":"https://www.creem.io/payment/prod_2UZej2OxAvlSGZHfCa2Q5h","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Fire%20in%20the%20night(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2140},{"id":"91713d9a-7be9-4795-80a6-958c78fc1e76","title":"Feel so good","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":145,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_162459.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Feel%20so%20good.mp3","audioPreset":"drill_dark","downloadFileName":"Feel so good.wav","fileSize":"45 MB","featured":false,"likes":222,"plays":2025,"creemUrl":"https://www.creem.io/payment/prod_1RVNoLlz0BKpHXgTkbybOk","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1RVNoLlz0BKpHXgTkbybOk","price":15,"status":"unreleased","trackId":"91713d9a-7be9-4795-80a6-958c78fc1e76","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Feel%20so%20good.mp3"}],"stemTrackIds":["91713d9a-7be9-4795-80a6-958c78fc1e76"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2025},{"id":"d6be028a-4189-4992-a472-b2dc9b44da73","title":"Electric tonight","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_154625.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight.mp3","audioPreset":"drill_dark","downloadFileName":"Electric tonight.wav","fileSize":"45 MB","featured":false,"likes":88,"plays":2849,"creemUrl":"https://www.creem.io/payment/prod_3rYv26WZqOyRMnEKdvCsVi","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_5gzo8WwEVnO8HlTlccDFd0","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3rYv26WZqOyRMnEKdvCsVi","price":15,"status":"unreleased","trackId":"d6be028a-4189-4992-a472-b2dc9b44da73","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5gzo8WwEVnO8HlTlccDFd0","price":30,"status":"unreleased","trackId":"d6be028a-4189-4992-a472-b2dc9b44da73","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight%20(instrumental).mp3"}],"stemTrackIds":["d6be028a-4189-4992-a472-b2dc9b44da73","50e08d92-7d1a-420a-be61-e4be1df311a0"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight%20(instrumental).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2849},{"id":"4901539b-783d-46bf-8612-527d910d1e15","title":"Electric hearts","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":148,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_153709.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts.mp3","audioPreset":"drill_dark","downloadFileName":"Electric hearts.wav","fileSize":"45 MB","featured":false,"likes":240,"plays":632,"creemUrl":"https://www.creem.io/payment/prod_6PzFnKh0leI4PQX7663lZq","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_3GaFMJZ46S9Kl3eHRaae5J","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6PzFnKh0leI4PQX7663lZq","price":15,"status":"unreleased","trackId":"4901539b-783d-46bf-8612-527d910d1e15","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_3GaFMJZ46S9Kl3eHRaae5J","price":30,"status":"unreleased","trackId":"4901539b-783d-46bf-8612-527d910d1e15","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/product/prod_2n9jn17ucumUPpPyICKoB1","price":5,"status":"unreleased","trackId":"4901539b-783d-46bf-8612-527d910d1e15","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Electric%20hearts(Acapella).mp3"}],"stemTrackIds":["4901539b-783d-46bf-8612-527d910d1e15","7a65b10c-8533-4b5d-8cc9-0be073372c5d"],"creemAcapellaUrl":"https://www.creem.io/product/prod_2n9jn17ucumUPpPyICKoB1","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Electric%20hearts(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":632},{"id":"31d0ec9e-4a94-438e-9690-228941852d5a","title":"Dust on my boots","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":130,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/ChatGPT%20Image%201%20sept.%202026%2C%2013_17_31.png","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dust%20on%20my%20boots.mp3","audioPreset":"drill_dark","downloadFileName":"Dust on my boots.wav","fileSize":"45 MB","featured":false,"likes":99,"plays":1894,"creemUrl":"https://www.creem.io/payment/prod_5joTMF0LOgXTzrdHJ4ZWwa","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5joTMF0LOgXTzrdHJ4ZWwa","price":15,"status":"unreleased","trackId":"31d0ec9e-4a94-438e-9690-228941852d5a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dust%20on%20my%20boots.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_6hE7XtzEoipG5cUd2z5OSy","price":30,"status":"unreleased","trackId":"31d0ec9e-4a94-438e-9690-228941852d5a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_5oDaIQFm5Zd0UNzklQuv9l","price":5,"status":"unreleased","trackId":"31d0ec9e-4a94-438e-9690-228941852d5a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots(Acapella).mp3"}],"stemTrackIds":["31d0ec9e-4a94-438e-9690-228941852d5a"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_6hE7XtzEoipG5cUd2z5OSy","creemAcapellaUrl":"https://www.creem.io/payment/prod_5oDaIQFm5Zd0UNzklQuv9l","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1894},{"id":"712a6bcb-a70f-447a-8540-032bba905db8","title":"City after dark","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_141826.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Cite%20%20after%20dark.mp3","audioPreset":"drill_dark","downloadFileName":"Cite  after dark.wav","fileSize":"45 MB","featured":false,"likes":135,"plays":1281,"creemUrl":"https://www.creem.io/payment/prod_7VkJ59ZFYiDFofjKJwO6TU","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7VkJ59ZFYiDFofjKJwO6TU","price":15,"status":"unreleased","trackId":"712a6bcb-a70f-447a-8540-032bba905db8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Cite%20%20after%20dark.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_T5ZIjqtwb3cJiOSSu5PUS","price":30,"status":"unreleased","trackId":"712a6bcb-a70f-447a-8540-032bba905db8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1QyyuSnDJMcdRQu7qJTMol","price":5,"status":"unreleased","trackId":"712a6bcb-a70f-447a-8540-032bba905db8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(Acapella).mp3"}],"stemTrackIds":["712a6bcb-a70f-447a-8540-032bba905db8"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_T5ZIjqtwb3cJiOSSu5PUS","creemAcapellaUrl":"https://www.creem.io/payment/prod_1QyyuSnDJMcdRQu7qJTMol","creemStemsMidiUrl":"https://www.creem.io/payment/prod_20MqIo6O7PwoHzEeGBBKmi","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1281},{"id":"d8671a4f-0327-48fd-a9ff-c826f6fa2982","title":"Chasing the horizon","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":132,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797025152291_chasing_the_horizon.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Chasing%20the%20horizon.mp3","audioPreset":"drill_dark","downloadFileName":"Chasing the horizon.wav","fileSize":"45 MB","featured":false,"likes":343,"plays":1481,"creemUrl":"https://www.creem.io/payment/prod_32JNc7EYTnZJMFKHzAq3vp","creemLabel":"Complete Song • WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_45iMn8YvC2Cg9QPpahzv3n","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_32JNc7EYTnZJMFKHzAq3vp","price":15,"status":"unreleased","trackId":"d8671a4f-0327-48fd-a9ff-c826f6fa2982","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Chasing%20the%20horizon.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_45iMn8YvC2Cg9QPpahzv3n","price":30,"status":"unreleased","trackId":"d8671a4f-0327-48fd-a9ff-c826f6fa2982","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Chasing%20the%20horizon%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_7bX3R3EEw8BZR46yupeu9o","price":5,"status":"unreleased","trackId":"d8671a4f-0327-48fd-a9ff-c826f6fa2982","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Chasing%20the%20horizon%20(Acapella).mp3"}],"stemTrackIds":["d8671a4f-0327-48fd-a9ff-c826f6fa2982","9d89e0b8-14fb-406a-af5c-5966424ad62a"],"creemAcapellaUrl":"https://www.creem.io/payment/prod_7bX3R3EEw8BZR46yupeu9o","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Chasing%20the%20horizon%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Chasing%20the%20horizon%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1481},{"id":"ef230398-bbd9-4209-836a-5051301ae45a","title":"Born for the ride","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/image_20261204_113743.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride.mp3","audioPreset":"drill_dark","downloadFileName":"Born for the ride.wav","fileSize":"45 MB","featured":false,"likes":191,"plays":498,"creemUrl":"https://www.creem.io/payment/prod_2ZIIEXB3kYRZmPDa21UZPw","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_tbiT9odo2V4ci4mdars8u","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2ZIIEXB3kYRZmPDa21UZPw","price":15,"status":"unreleased","trackId":"ef230398-bbd9-4209-836a-5051301ae45a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_tbiT9odo2V4ci4mdars8u","price":30,"status":"unreleased","trackId":"ef230398-bbd9-4209-836a-5051301ae45a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/product/prod_4W4qKIfMGMS0AsXrrQM8D7","price":5,"status":"unreleased","trackId":"ef230398-bbd9-4209-836a-5051301ae45a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Born%20for%20the%20ride%20(Acapella).mp3"}],"stemTrackIds":["ef230398-bbd9-4209-836a-5051301ae45a","312b2107-e033-42b8-908d-08e288b799f4"],"creemAcapellaUrl":"https://www.creem.io/product/prod_4W4qKIfMGMS0AsXrrQM8D7","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Born%20for%20the%20ride%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":498},{"id":"497d5519-d482-4bf7-883b-f0b4ea3cc244","title":"Beyond the city lights","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_170733.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights.mp3","audioPreset":"drill_dark","downloadFileName":"Beyond the city lights.wav","fileSize":"45 MB","featured":false,"likes":266,"plays":2176,"creemUrl":"https://www.creem.io/payment/prod_5trCQL3divQ3ahOTd9HJQg","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_4lrwXmXupHeGwGxnBYPqCO","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5trCQL3divQ3ahOTd9HJQg","price":15,"status":"unreleased","trackId":"497d5519-d482-4bf7-883b-f0b4ea3cc244","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_4lrwXmXupHeGwGxnBYPqCO","price":30,"status":"unreleased","trackId":"497d5519-d482-4bf7-883b-f0b4ea3cc244","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_4TAMDphiSTitox16F2IFWx","price":5,"status":"unreleased","trackId":"497d5519-d482-4bf7-883b-f0b4ea3cc244","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Beyond%20the%20city%20lights(Acapella).mp3"}],"stemTrackIds":["497d5519-d482-4bf7-883b-f0b4ea3cc244","a137d502-b344-4af1-8c57-7619b2d95d89"],"creemAcapellaUrl":"https://www.creem.io/payment/prod_4TAMDphiSTitox16F2IFWx","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights%20(%20instrumental).mp3","releasedPreviewUrl":"","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Beyond%20the%20city%20lights(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2176},{"id":"b854b816-3784-436b-bb88-4b2aff4e656b","title":"Ashes on the highway","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":138,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_163306.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ashes%20on%20the%20highway.mp3","audioPreset":"drill_dark","downloadFileName":"Ashes on the highway.wav","fileSize":"45 MB","featured":false,"likes":37,"plays":2989,"creemUrl":"https://www.creem.io/payment/prod_52vumla0bsLJylyea329Gi","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_52vumla0bsLJylyea329Gi","price":15,"status":"unreleased","trackId":"b854b816-3784-436b-bb88-4b2aff4e656b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ashes%20on%20the%20highway.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1ZOj8ImeHnyfpMe35Az8ZF","price":30,"status":"unreleased","trackId":"b854b816-3784-436b-bb88-4b2aff4e656b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_3g24RTMjRHrGHOKu98yDEx","price":5,"status":"unreleased","trackId":"b854b816-3784-436b-bb88-4b2aff4e656b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(Acapella).mp3"}],"stemTrackIds":["b854b816-3784-436b-bb88-4b2aff4e656b"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_1ZOj8ImeHnyfpMe35Az8ZF","creemAcapellaUrl":"https://www.creem.io/payment/prod_3g24RTMjRHrGHOKu98yDEx","creemStemsMidiUrl":"https://www.creem.io/payment/prod_dn2WbtFdlZIRYfl6s8cSw","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2989},{"id":"4c2ff5c1-0fce-4680-a062-c202224b3967","title":"After the storm","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":139,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_155551.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/After%20the%20storm.mp3","audioPreset":"drill_dark","downloadFileName":"After the storm.wav","fileSize":"45 MB","featured":false,"likes":263,"plays":1001,"creemUrl":"https://www.creem.io/payment/prod_4VXyFaaciVcJZTWZlFX2Rz","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4VXyFaaciVcJZTWZlFX2Rz","price":15,"status":"unreleased","trackId":"4c2ff5c1-0fce-4680-a062-c202224b3967","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/After%20the%20storm.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7O0Ne8AZhFKlT7lOwOHssl","price":30,"status":"unreleased","trackId":"4c2ff5c1-0fce-4680-a062-c202224b3967","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_648cSCWyj5PEjFNk5jvGfR","price":5,"status":"unreleased","trackId":"4c2ff5c1-0fce-4680-a062-c202224b3967","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(Acapella).mp3"}],"stemTrackIds":["4c2ff5c1-0fce-4680-a062-c202224b3967"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_7O0Ne8AZhFKlT7lOwOHssl","creemAcapellaUrl":"https://www.creem.io/payment/prod_648cSCWyj5PEjFNk5jvGfR","creemStemsMidiUrl":"https://www.creem.io/payment/prod_5cbuGF30qfZaBqkhOlCess","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1001},{"id":"f1cc0d4b-1852-41af-961a-8159c4f36fb8","title":"After the last dance","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_150715.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/After%20the%20last%20dance.mp3","audioPreset":"drill_dark","downloadFileName":"After the last dance.wav","fileSize":"45 MB","featured":false,"likes":33,"plays":2440,"creemUrl":"https://www.creem.io/payment/prod_2TI8Q4FZLGjEY7TbLSAlrt","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2TI8Q4FZLGjEY7TbLSAlrt","price":15,"status":"unreleased","trackId":"f1cc0d4b-1852-41af-961a-8159c4f36fb8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/After%20the%20last%20dance.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5q9sID57eief0BJ4wMFA3N","price":30,"status":"unreleased","trackId":"f1cc0d4b-1852-41af-961a-8159c4f36fb8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_7RHhC8t8w5Ie1TT6sBKZ8W","price":5,"status":"unreleased","trackId":"f1cc0d4b-1852-41af-961a-8159c4f36fb8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(Acapella).mp3"}],"stemTrackIds":["f1cc0d4b-1852-41af-961a-8159c4f36fb8"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_5q9sID57eief0BJ4wMFA3N","creemAcapellaUrl":"https://www.creem.io/payment/prod_7RHhC8t8w5Ie1TT6sBKZ8W","creemStemsMidiUrl":"https://www.creem.io/payment/prod_5UC4qgqK0S3dOcOEpn7urq","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":2440},{"id":"track_5c7463ab","title":"Tu es ma chanson","description":"HQ Master Audio • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":145,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_181137.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20ma%20chanson.mp3","audioPreset":"drill_dark","downloadFileName":"Tu es ma chanson.wav","fileSize":"35 MB","featured":false,"likes":307,"plays":2434,"creemUrl":"https://www.creem.io/payment/prod_4kTC5jqWuHK1e7HzEkyHTD","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4kTC5jqWuHK1e7HzEkyHTD","price":2,"status":"released","trackId":"track_5c7463ab","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20ma%20chanson.mp3"}],"stemTrackIds":["track_5c7463ab"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20ma%20chanson.mp3","artist":"FALLEN 75 FRANCE","views":2434},{"id":"track_e8cec7af","title":"Tu as rougie pour moi","description":"HQ Master Audio • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20as%20rougie%20pour%20moi.mp3","audioPreset":"drill_dark","downloadFileName":"Tu as rougie pour moi.wav","fileSize":"35 MB","featured":false,"likes":130,"plays":2400,"stems":[],"stemTrackIds":["track_e8cec7af"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20as%20rougie%20pour%20moi.mp3","artist":"FALLEN 75 FRANCE","views":2400},{"id":"track_238c52ef","title":"Love looks good on us","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":130,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_190352.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us.mp3","audioPreset":"drill_dark","downloadFileName":"Love looks good on us.wav","fileSize":"35 MB","featured":false,"likes":255,"plays":2477,"creemUrl":"https://www.creem.io/payment/prod_2QDmBwChn0vXnYz2ztkxHr","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_X65MGwY4CpFhoLflsgxQN","creemAcapellaUrl":"https://www.creem.io/payment/prod_5RlaqkD68WiSbH9D8pbY9J","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2QDmBwChn0vXnYz2ztkxHr","price":15,"status":"unreleased","trackId":"track_238c52ef","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_X65MGwY4CpFhoLflsgxQN","price":30,"status":"unreleased","trackId":"track_238c52ef","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_5RlaqkD68WiSbH9D8pbY9J","price":5,"status":"unreleased","trackId":"track_238c52ef","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us(%20acapila).mp3"}],"stemTrackIds":["track_891d3f44","track_48f9d385","track_238c52ef"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2477},{"id":"track_2ac34f71","title":"Best part of my day","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":133,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_165254.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day.mp3","audioPreset":"drill_dark","downloadFileName":"Best part of my day.wav","fileSize":"35 MB","featured":false,"likes":121,"plays":2170,"creemUrl":"https://www.creem.io/payment/prod_6yyQFVIsDhHAxG3OijMfCi","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_nF6NguEyJlRYGXNTjKEt5","creemAcapellaUrl":"https://www.creem.io/payment/prod_3BNCDLWnSNBj5w05Idhg82","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6yyQFVIsDhHAxG3OijMfCi","price":15,"status":"unreleased","trackId":"track_2ac34f71","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_nF6NguEyJlRYGXNTjKEt5","price":30,"status":"unreleased","trackId":"track_2ac34f71","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_3BNCDLWnSNBj5w05Idhg82","price":5,"status":"unreleased","trackId":"track_2ac34f71","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(%20acapila).mp3"}],"stemTrackIds":["track_75567a56","track_67e4d914","track_2ac34f71"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2170},{"id":"track_a7836fe7","title":"Dancing into your heart","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261203_172145.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart.mp3","audioPreset":"drill_dark","downloadFileName":"Dancing into your heart.wav","fileSize":"35 MB","featured":false,"likes":328,"plays":3404,"creemUrl":"https://www.creem.io/payment/prod_4iSYrP97aT5OQqC3mRFcnw","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_6aFYPtt2YbdTimyCJEXuQk","creemAcapellaUrl":"https://www.creem.io/payment/prod_16eBgXCJDxQwawiPPKPn5K","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4iSYrP97aT5OQqC3mRFcnw","price":15,"status":"unreleased","trackId":"track_a7836fe7","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_6aFYPtt2YbdTimyCJEXuQk","price":30,"status":"unreleased","trackId":"track_a7836fe7","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_16eBgXCJDxQwawiPPKPn5K","price":5,"status":"unreleased","trackId":"track_a7836fe7","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart%20(acapila).mp3"}],"stemTrackIds":["track_02e84f6b","track_3b4e6b4c","track_a7836fe7"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart%20(acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":3404},{"id":"track_2c3e0804","title":"Drive me home tonight","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":138,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_152043.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight.mp3","audioPreset":"drill_dark","downloadFileName":"Drive me home tonight.wav","fileSize":"35 MB","featured":false,"likes":286,"plays":1373,"creemUrl":"https://www.creem.io/payment/prod_4TipesmgYFHYVCmquUiVUJ","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_3t9vQLgf4SayOQ9mXbI1tK","creemAcapellaUrl":"https://www.creem.io/payment/prod_1tqByFquue6bXAyd88Cwih","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4TipesmgYFHYVCmquUiVUJ","price":15,"status":"unreleased","trackId":"track_2c3e0804","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_3t9vQLgf4SayOQ9mXbI1tK","price":30,"status":"unreleased","trackId":"track_2c3e0804","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1tqByFquue6bXAyd88Cwih","price":5,"status":"unreleased","trackId":"track_2c3e0804","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20acapila).mp3"}],"stemTrackIds":["track_5184570d","track_2c3e0804","track_f7daa68c"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1373},{"id":"track_4e181532","title":"Every little thing","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":142,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160944.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Evry%20little%20thing.mp3","audioPreset":"drill_dark","downloadFileName":"Evry little thing.wav","fileSize":"35 MB","featured":false,"likes":79,"plays":1660,"creemUrl":"https://www.creem.io/payment/prod_BcDGlJLAXecaxjZSgYBTU","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_7JWelQPiyqqRriF7EYBQE3","creemAcapellaUrl":"https://www.creem.io/payment/prod_6dObHFVdXcO1gtJOua4LX8","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_BcDGlJLAXecaxjZSgYBTU","price":15,"status":"unreleased","trackId":"track_4e181532","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Evry%20little%20thing.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7JWelQPiyqqRriF7EYBQE3","price":30,"status":"unreleased","trackId":"track_4e181532","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6dObHFVdXcO1gtJOua4LX8","price":5,"status":"unreleased","trackId":"track_4e181532","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20acapila).mp3"}],"stemTrackIds":["track_5b90ebef","track_6b1130ee","track_4e181532"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1660},{"id":"track_c55c9b3b","title":"Love found us dancing","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":144,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_184537.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing.mp3","audioPreset":"drill_dark","downloadFileName":"Love found us dancing.wav","fileSize":"35 MB","featured":false,"likes":296,"plays":2579,"creemUrl":"https://www.creem.io/payment/prod_6xA2WsTIhhzGeV4FAdXrAL","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_5j3zd52GR4t99r7YGOOaGZ","creemAcapellaUrl":"https://www.creem.io/payment/prod_5Xd9XnW0eic8ITLkNu0Gj9","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6xA2WsTIhhzGeV4FAdXrAL","price":15,"status":"unreleased","trackId":"track_c55c9b3b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5j3zd52GR4t99r7YGOOaGZ","price":30,"status":"unreleased","trackId":"track_c55c9b3b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_5Xd9XnW0eic8ITLkNu0Gj9","price":5,"status":"unreleased","trackId":"track_c55c9b3b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing(%20acapila).mp3"}],"stemTrackIds":["track_69646ce5","track_c55c9b3b","track_7406ddfe"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2579},{"id":"track_698ffeeb","title":"Make our own sunshine","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":148,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_191805.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine.mp3","audioPreset":"drill_dark","downloadFileName":"Make our own sunshine.wav","fileSize":"35 MB","featured":false,"likes":33,"plays":1645,"creemUrl":"https://www.creem.io/payment/prod_4j6DpSyPzzlOzRQSXbmXDG","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_mEGEmZGxenEH32DoU3T6C","creemAcapellaUrl":"https://www.creem.io/payment/prod_1hwKIKh9VTWzAbyhEOGCG1","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4j6DpSyPzzlOzRQSXbmXDG","price":15,"status":"unreleased","trackId":"track_698ffeeb","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_mEGEmZGxenEH32DoU3T6C","price":30,"status":"unreleased","trackId":"track_698ffeeb","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1hwKIKh9VTWzAbyhEOGCG1","price":5,"status":"unreleased","trackId":"track_698ffeeb","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20acapila).mp3"}],"stemTrackIds":["track_eb2aa38c","track_1fbbefc5","track_698ffeeb"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1645},{"id":"track_af7ed093","title":"Monday feels like friday","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_201236.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday.mp3","audioPreset":"drill_dark","downloadFileName":"Monday feels like friday.wav","fileSize":"35 MB","featured":false,"likes":132,"plays":825,"creemUrl":"https://www.creem.io/payment/prod_3hRsNPo6WM5Mv8eTgsKm9h","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_Nfu7VZS4jSld0m16oQsmp","creemAcapellaUrl":"https://www.creem.io/payment/prod_DfAL2jOWPcC0D25iH2sAD","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3hRsNPo6WM5Mv8eTgsKm9h","price":15,"status":"unreleased","trackId":"track_af7ed093","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_Nfu7VZS4jSld0m16oQsmp","price":30,"status":"unreleased","trackId":"track_af7ed093","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_DfAL2jOWPcC0D25iH2sAD","price":5,"status":"unreleased","trackId":"track_af7ed093","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20acapila).mp3"}],"stemTrackIds":["track_edaaf0ee","track_467fab17","track_af7ed093"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":825},{"id":"track_e47a311c","title":"One more song","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_180026.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song.mp3","audioPreset":"drill_dark","downloadFileName":"One more song.wav","fileSize":"35 MB","featured":false,"likes":187,"plays":1301,"creemUrl":"https://www.creem.io/payment/prod_35Q7aIjGGww5fGLNnPIpRT","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_4Vu0ljV8Rm4LHmsmjDHz3h","creemAcapellaUrl":"https://www.creem.io/payment/prod_44DxyiLsv1xpyVoM1Ux0Tn","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_35Q7aIjGGww5fGLNnPIpRT","price":15,"status":"unreleased","trackId":"track_e47a311c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_4Vu0ljV8Rm4LHmsmjDHz3h","price":30,"status":"unreleased","trackId":"track_e47a311c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_44DxyiLsv1xpyVoM1Ux0Tn","price":5,"status":"unreleased","trackId":"track_e47a311c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20acapila).mp3"}],"stemTrackIds":["track_37fb58ef","track_c77d2e71","track_e47a311c"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1301},{"id":"track_5a3a1b1c","title":"Tonight feels like forever","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":137,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/tonight%20feel%20like%20for%20ever.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever.mp3","audioPreset":"drill_dark","downloadFileName":"Tonight feels like forever.wav","fileSize":"35 MB","featured":false,"likes":254,"plays":2292,"creemUrl":"https://www.creem.io/payment/prod_2B1SY3w1KerFM8XfP4eIu9","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_5ECxJc7PXPT3mzy1EIGZzU","creemAcapellaUrl":"https://www.creem.io/payment/prod_7UKFp1VPqPPYgYEeYB0PJU","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2B1SY3w1KerFM8XfP4eIu9","price":15,"status":"unreleased","trackId":"track_5a3a1b1c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_5ECxJc7PXPT3mzy1EIGZzU","price":30,"status":"unreleased","trackId":"track_5a3a1b1c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_7UKFp1VPqPPYgYEeYB0PJU","price":5,"status":"unreleased","trackId":"track_5a3a1b1c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20acapila).mp3"}],"stemTrackIds":["track_0fc20a65","track_c06907b8","track_5a3a1b1c"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2292},{"id":"track_7dd0753a","title":"Under the city lights","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/under%20the%20city%20lights.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights.mp3","audioPreset":"drill_dark","downloadFileName":"Under the city lights.wav","fileSize":"35 MB","featured":false,"likes":108,"plays":2922,"creemUrl":"https://www.creem.io/payment/prod_h3VWaz1MSktrWWhm8KTKC","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_7h9PGl0ji9lcaW3XytcFQS","creemAcapellaUrl":"https://www.creem.io/payment/prod_6FkNgsvIgtkbAMuptXaZTV","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_h3VWaz1MSktrWWhm8KTKC","price":15,"status":"unreleased","trackId":"track_7dd0753a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7h9PGl0ji9lcaW3XytcFQS","price":30,"status":"unreleased","trackId":"track_7dd0753a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6FkNgsvIgtkbAMuptXaZTV","price":5,"status":"unreleased","trackId":"track_7dd0753a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(%20acapila).mp3"}],"stemTrackIds":["track_3302c5e5","track_cf778ca9","track_7dd0753a"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2922},{"id":"track_f8722a9a","title":"We own this night","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":143,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/we%20own%20this%20night.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night.mp3","audioPreset":"drill_dark","downloadFileName":"We own this night.wav","fileSize":"35 MB","featured":false,"likes":287,"plays":1388,"creemUrl":"https://www.creem.io/payment/prod_3bqYoNNSwimGyr5TUww9cf","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_2tFrQ0LUW7xWaRQEU9zSZY","creemAcapellaUrl":"https://www.creem.io/payment/prod_442T1MYMaKQqJNgcH1Iyvu","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3bqYoNNSwimGyr5TUww9cf","price":15,"status":"unreleased","trackId":"track_f8722a9a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_2tFrQ0LUW7xWaRQEU9zSZY","price":30,"status":"unreleased","trackId":"track_f8722a9a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_442T1MYMaKQqJNgcH1Iyvu","price":5,"status":"unreleased","trackId":"track_f8722a9a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night(%20acapila).mp3"}],"stemTrackIds":["track_b13392c7","track_1d387347","track_f8722a9a"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night(%20acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1388},{"id":"track_38aab3f8","title":"Where love leads","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_142948.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads.mp3","audioPreset":"drill_dark","downloadFileName":"Where love leads.wav","fileSize":"35 MB","featured":false,"likes":299,"plays":2863,"creemUrl":"https://www.creem.io/payment/prod_QGL2gJJn76bGiJQYv8CWD","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_7bXEcxvNHMrhk820FPZzW0","creemAcapellaUrl":"https://www.creem.io/payment/prod_1baZvjiV7NTVuuoAPDFvpa","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_QGL2gJJn76bGiJQYv8CWD","price":15,"status":"unreleased","trackId":"track_38aab3f8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7bXEcxvNHMrhk820FPZzW0","price":30,"status":"unreleased","trackId":"track_38aab3f8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_1baZvjiV7NTVuuoAPDFvpa","price":5,"status":"unreleased","trackId":"track_38aab3f8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(acapila).mp3"}],"stemTrackIds":["track_fab92970","track_15bde57f","track_38aab3f8"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":2863},{"id":"track_18d0bafc","title":"You turned my world around","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":149,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_144558.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20.mp3","audioPreset":"drill_dark","downloadFileName":"You turned my world around.wav","fileSize":"35 MB","featured":false,"likes":245,"plays":1119,"creemUrl":"https://www.creem.io/payment/prod_uNqRGkNlaldl1Iln67dn2","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_2sSwQ2Ez1QJkiaZimD6fMl","creemAcapellaUrl":"https://www.creem.io/payment/prod_12ZkQNdRlEyNR3CLGhTgmS","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_uNqRGkNlaldl1Iln67dn2","price":15,"status":"unreleased","trackId":"track_18d0bafc","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_2sSwQ2Ez1QJkiaZimD6fMl","price":30,"status":"unreleased","trackId":"track_18d0bafc","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(%20instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_12ZkQNdRlEyNR3CLGhTgmS","price":5,"status":"unreleased","trackId":"track_18d0bafc","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(acapila).mp3"}],"stemTrackIds":["track_b634cc23","track_e0b9eb99","track_18d0bafc"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(%20instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(acapila).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":1119},{"id":"track_04644b50","title":"What the road took","description":"HQ Master Audio • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Unreleased","Anglais","Studio Master","Instrumental","Acapella"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/what%20the%20road%20took.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took.mp3","audioPreset":"drill_dark","downloadFileName":"What the road took.wav","fileSize":"35 MB","featured":false,"likes":82,"plays":994,"creemUrl":"https://www.creem.io/payment/prod_KL0VR0dyEp9CO5PPzKiQq","creemLabel":"WAV License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_1Z2Fl84BTDPO1cZ50klc3M","creemAcapellaUrl":"https://www.creem.io/payment/prod_6kyDOaTB0F815c2uD0OSBm","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_KL0VR0dyEp9CO5PPzKiQq","price":15,"status":"unreleased","trackId":"track_04644b50","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1Z2Fl84BTDPO1cZ50klc3M","price":30,"status":"unreleased","trackId":"track_04644b50","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took(intrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_6kyDOaTB0F815c2uD0OSBm","price":5,"status":"unreleased","trackId":"track_04644b50","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20rood%20took(Acapela).mp3"}],"stemTrackIds":["track_fa7097ad","track_04644b50","track_d7bd1ce2"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took(intrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20rood%20took(Acapela).mp3","releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":994},{"id":"1e949267-e951-4eb3-af4e-47a6e4116c26","title":"Your name in the wall","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":133,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_182322.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Your%20name%20in%20the%20wall.mp3","audioPreset":"drill_dark","downloadFileName":"Your name in the wall.wav","fileSize":"35 MB","featured":false,"likes":72,"plays":828,"creemUrl":"https://www.creem.io/payment/prod_3TkzjxwTdTWT0KuIbSc7jC","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3TkzjxwTdTWT0KuIbSc7jC","price":2,"status":"released","trackId":"1e949267-e951-4eb3-af4e-47a6e4116c26","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Your%20name%20in%20the%20wall.mp3"}],"stemTrackIds":["1e949267-e951-4eb3-af4e-47a6e4116c26"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Your%20name%20in%20the%20wall.mp3","artist":"FALLEN 75 FRANCE","views":828},{"id":"0ecfca2e-418d-4f6e-bf74-b05ae66aa133","title":"We have the sun","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_184153.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/We%20have%20the%20sun.mp3","audioPreset":"drill_dark","downloadFileName":"We have the sun.wav","fileSize":"35 MB","featured":false,"likes":313,"plays":1485,"creemUrl":"https://www.creem.io/payment/prod_fWZPCrMpgrfYJTuHxDtZ4","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_fWZPCrMpgrfYJTuHxDtZ4","price":2,"status":"released","trackId":"0ecfca2e-418d-4f6e-bf74-b05ae66aa133","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/We%20have%20the%20sun.mp3"}],"stemTrackIds":["0ecfca2e-418d-4f6e-bf74-b05ae66aa133"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/We%20have%20the%20sun.mp3","artist":"FALLEN 75 FRANCE","views":1485},{"id":"e4024213-f0e3-4684-b3b2-49a83288ce74","title":"Valerie my love","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":135,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_185247.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Valerie%20my%20love.mp3","audioPreset":"drill_dark","downloadFileName":"Valerie my love.wav","fileSize":"35 MB","featured":false,"likes":189,"plays":540,"creemUrl":"https://www.creem.io/payment/prod_5wtNitK7YWZZ44aNBD7O4M","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5wtNitK7YWZZ44aNBD7O4M","price":2,"status":"released","trackId":"e4024213-f0e3-4684-b3b2-49a83288ce74","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Valerie%20my%20love.mp3"}],"stemTrackIds":["e4024213-f0e3-4684-b3b2-49a83288ce74"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Valerie%20my%20love.mp3","artist":"FALLEN 75 FRANCE","views":540},{"id":"465a3a92-da44-4fc0-986e-380dd8464e88","title":"Un amour de nuit","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_190301.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Un%20amour%20de%20nuit.mp3","audioPreset":"drill_dark","downloadFileName":"Un amour de nuit.wav","fileSize":"35 MB","featured":false,"likes":183,"plays":3245,"creemUrl":"https://www.creem.io/payment/prod_6bz4JuPYuYZ9vlnSrQ2hus","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6bz4JuPYuYZ9vlnSrQ2hus","price":2,"status":"released","trackId":"465a3a92-da44-4fc0-986e-380dd8464e88","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Un%20amour%20de%20nuit.mp3"}],"stemTrackIds":["465a3a92-da44-4fc0-986e-380dd8464e88"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Un%20amour%20de%20nuit.mp3","artist":"FALLEN 75 FRANCE","views":3245},{"id":"f27a919b-4da4-4218-9929-070f94583565","title":"Tu es à moi","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":137,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132250.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20%C3%A0%20moi.mp3","audioPreset":"drill_dark","downloadFileName":"Tu es à moi.wav","fileSize":"35 MB","featured":false,"likes":268,"plays":1569,"creemUrl":"https://www.creem.io/payment/prod_32BwAGUIFpZQyqpzMHgGbx","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_32BwAGUIFpZQyqpzMHgGbx","price":2,"status":"released","trackId":"f27a919b-4da4-4218-9929-070f94583565","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20%C3%A0%20moi.mp3"}],"stemTrackIds":["f27a919b-4da4-4218-9929-070f94583565"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20%C3%A0%20moi.mp3","artist":"FALLEN 75 FRANCE","views":1569},{"id":"8b7091fa-cb13-4a52-b681-f8ae1d944768","title":"Tu es partie sans bruit","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":138,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132251.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20paertie%20sans%20bruit.mp3","audioPreset":"drill_dark","downloadFileName":"Tu es paertie sans bruit.wav","fileSize":"35 MB","featured":false,"likes":113,"plays":679,"creemUrl":"https://www.creem.io/payment/prod_5KY0ucCPFrUvZmQ0cjb08e","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5KY0ucCPFrUvZmQ0cjb08e","price":2,"status":"released","trackId":"8b7091fa-cb13-4a52-b681-f8ae1d944768","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20paertie%20sans%20bruit.mp3"}],"stemTrackIds":["8b7091fa-cb13-4a52-b681-f8ae1d944768"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tu%20es%20paertie%20sans%20bruit.mp3","artist":"FALLEN 75 FRANCE","views":679},{"id":"2ac0ddcf-c7fc-44eb-8da8-6ff957c413e9","title":"Ton sourire est une lumière","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":139,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796673692040_image_20261204_171309.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20sourire%20est%20une%20lumi%C3%A8re.mp3","audioPreset":"drill_dark","downloadFileName":"Ton sourire est une lumière.wav","fileSize":"35 MB","featured":false,"likes":264,"plays":1652,"creemUrl":"https://www.creem.io/payment/prod_G8EMSw4H2ZXqXHRSzLQPK","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_G8EMSw4H2ZXqXHRSzLQPK","price":2,"status":"released","trackId":"2ac0ddcf-c7fc-44eb-8da8-6ff957c413e9","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20sourire%20est%20une%20lumi%C3%A8re.mp3"}],"stemTrackIds":["2ac0ddcf-c7fc-44eb-8da8-6ff957c413e9"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20sourire%20est%20une%20lumi%C3%A8re.mp3","artist":"FALLEN 75 FRANCE","views":1652},{"id":"0b06b17d-6ce0-4370-a5f0-b7e0daaa9e05","title":"Ton parfum sur mon echarpe","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132252_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20parfum%20sur%20mon%20echarpe.mp3","audioPreset":"drill_dark","downloadFileName":"Ton parfum sur mon echarpe.wav","fileSize":"35 MB","featured":false,"likes":112,"plays":2273,"creemUrl":"https://www.creem.io/payment/prod_5a4K7SJ5ECr2Eui1hwCt78","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5a4K7SJ5ECr2Eui1hwCt78","price":2,"status":"released","trackId":"0b06b17d-6ce0-4370-a5f0-b7e0daaa9e05","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20parfum%20sur%20mon%20echarpe.mp3"}],"stemTrackIds":["0b06b17d-6ce0-4370-a5f0-b7e0daaa9e05"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Ton%20parfum%20sur%20mon%20echarpe.mp3","artist":"FALLEN 75 FRANCE","views":2273},{"id":"c9216d41-26e7-4f89-ac67-8ca0fc87e623","title":"The town we left behind","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":141,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"/covers/image_20261204_132252_2.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20town%20we%20left%20behind.mp3","audioPreset":"drill_dark","downloadFileName":"The town we left behind.wav","fileSize":"35 MB","featured":false,"likes":263,"plays":3401,"creemUrl":"https://www.creem.io/payment/prod_6Vj71AoSjcGKsLqmuHKvl9","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6Vj71AoSjcGKsLqmuHKvl9","price":2,"status":"released","trackId":"c9216d41-26e7-4f89-ac67-8ca0fc87e623","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20town%20we%20left%20behind.mp3"}],"stemTrackIds":["c9216d41-26e7-4f89-ac67-8ca0fc87e623"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20town%20we%20left%20behind.mp3","artist":"FALLEN 75 FRANCE","views":3401},{"id":"6ec6a2d0-faed-416c-9f72-832b91cb8b8c","title":"T'as du faire un choix","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":142,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132257.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/T'as%20du%20faire%20un%20choix.mp3","audioPreset":"drill_dark","downloadFileName":"T'as du faire un choix.wav","fileSize":"35 MB","featured":false,"likes":209,"plays":3095,"creemUrl":"https://www.creem.io/payment/prod_1xqB5mDIelhvjlNWH4RvmI","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1xqB5mDIelhvjlNWH4RvmI","price":2,"status":"released","trackId":"6ec6a2d0-faed-416c-9f72-832b91cb8b8c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/T'as%20du%20faire%20un%20choix.mp3"}],"stemTrackIds":["6ec6a2d0-faed-416c-9f72-832b91cb8b8c"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/T'as%20du%20faire%20un%20choix.mp3","artist":"FALLEN 75 FRANCE","views":3095},{"id":"dacebe9e-7204-4a38-871e-e12d7bc7c453","title":"Sans me dire pourquoi","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":143,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132250_2.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sans%20me%20dire%20pourquoi.mp3","audioPreset":"drill_dark","downloadFileName":"Sans me dire pourquoi.wav","fileSize":"35 MB","featured":false,"likes":235,"plays":3429,"creemUrl":"https://www.creem.io/payment/prod_2UpVWFt8sAXrg3yFCDbTY3","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2UpVWFt8sAXrg3yFCDbTY3","price":2,"status":"released","trackId":"dacebe9e-7204-4a38-871e-e12d7bc7c453","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sans%20me%20dire%20pourquoi.mp3"}],"stemTrackIds":["dacebe9e-7204-4a38-871e-e12d7bc7c453"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Sans%20me%20dire%20pourquoi.mp3","artist":"FALLEN 75 FRANCE","views":3429},{"id":"6e2f649b-7195-4f3b-afdf-48c772731e1a","title":"Rich girl (duet)","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":144,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_183400.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Rich%20girl%20(duet).mp3","audioPreset":"drill_dark","downloadFileName":"Rich girl (duet).wav","fileSize":"35 MB","featured":false,"likes":194,"plays":2133,"creemUrl":"https://www.creem.io/payment/prod_6dUbQMHt3LYZ5lB2BHSJay","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6dUbQMHt3LYZ5lB2BHSJay","price":2,"status":"released","trackId":"6e2f649b-7195-4f3b-afdf-48c772731e1a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Rich%20girl%20(duet).mp3"}],"stemTrackIds":["6e2f649b-7195-4f3b-afdf-48c772731e1a"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Rich%20girl%20(duet).mp3","artist":"FALLEN 75 FRANCE","views":2133},{"id":"30262458-0a81-4e83-aa01-905d9a94ec73","title":"Reine de mon coeur","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"francais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":145,"key":"D Minor","tags":["Unreleased","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_182058.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Reine%20de%20mon%20coeur.mp3","audioPreset":"drill_dark","downloadFileName":"Reine de mon coeur.wav","fileSize":"35 MB","featured":false,"likes":179,"plays":3018,"creemUrl":"https://www.creem.io/payment/prod_2kyvHSb0yhlMyxQiX1iZWF","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2kyvHSb0yhlMyxQiX1iZWF","price":15,"status":"unreleased","trackId":"30262458-0a81-4e83-aa01-905d9a94ec73","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Reine%20de%20mon%20coeur.mp3"}],"stemTrackIds":["30262458-0a81-4e83-aa01-905d9a94ec73"],"releasedPreviewUrl":"","artist":"FALLEN 75 FRANCE","views":3018},{"id":"a6fdfdc1-1853-4de2-ab81-5d057326de21","title":"Par hasard","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132257_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Par%20hasard.mp3","audioPreset":"drill_dark","downloadFileName":"Par hasard.wav","fileSize":"35 MB","featured":false,"likes":55,"plays":1429,"creemUrl":"https://www.creem.io/payment/prod_5EVGnDq9rrnwTbgn55lpF","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5EVGnDq9rrnwTbgn55lpF","price":2,"status":"released","trackId":"a6fdfdc1-1853-4de2-ab81-5d057326de21","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Par%20hasard.mp3"}],"stemTrackIds":["a6fdfdc1-1853-4de2-ab81-5d057326de21"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Par%20hasard.mp3","artist":"FALLEN 75 FRANCE","views":1429},{"id":"cfca0618-55e1-49df-97c0-3f7074fc1807","title":"On va ecrire notre histoire","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":147,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796673962589_image_20261204_132250_3.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20va%20ecrire%20notre%20histoire.mp3","audioPreset":"drill_dark","downloadFileName":"On va ecrire notre histoire.wav","fileSize":"35 MB","featured":false,"likes":130,"plays":3042,"creemUrl":"https://www.creem.io/payment/prod_6fCyQDqNwIHa9n1iJjpyS","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6fCyQDqNwIHa9n1iJjpyS","price":2,"status":"released","trackId":"cfca0618-55e1-49df-97c0-3f7074fc1807","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20va%20ecrire%20notre%20histoire.mp3"}],"stemTrackIds":["cfca0618-55e1-49df-97c0-3f7074fc1807"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20va%20ecrire%20notre%20histoire.mp3","artist":"FALLEN 75 FRANCE","views":3042},{"id":"8f561856-be66-47de-8ec7-d45936a99a28","title":"On s'est aimè à paris","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":148,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_175032.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20s'est%20aim%C3%A8%20%C3%A0%20paris.mp3","audioPreset":"drill_dark","downloadFileName":"On s'est aimè à paris.wav","fileSize":"35 MB","featured":false,"likes":309,"plays":1505,"creemUrl":"https://www.creem.io/payment/prod_2ImThS2V8ymikfKpEZbaPg","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2ImThS2V8ymikfKpEZbaPg","price":2,"status":"released","trackId":"8f561856-be66-47de-8ec7-d45936a99a28","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20s'est%20aim%C3%A8%20%C3%A0%20paris.mp3"}],"stemTrackIds":["8f561856-be66-47de-8ec7-d45936a99a28"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20s'est%20aim%C3%A8%20%C3%A0%20paris.mp3","artist":"FALLEN 75 FRANCE","views":1505},{"id":"f9f26690-b302-43ac-a4d4-60e947e50e25","title":"On est bien","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":149,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132250_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20est%20bien.mp3","audioPreset":"drill_dark","downloadFileName":"On est bien.wav","fileSize":"35 MB","featured":false,"likes":70,"plays":2798,"creemUrl":"https://www.creem.io/payment/prod_4I6XItBbdBJ9u1fn1Daxzo","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4I6XItBbdBJ9u1fn1Daxzo","price":2,"status":"released","trackId":"f9f26690-b302-43ac-a4d4-60e947e50e25","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20est%20bien.mp3"}],"stemTrackIds":["f9f26690-b302-43ac-a4d4-60e947e50e25"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20est%20bien.mp3","artist":"FALLEN 75 FRANCE","views":2798},{"id":"d6c629cc-50eb-49cc-9866-67461ec3da31","title":"On dance c'est tout","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":130,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132251_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20dance%20c'est%20tout.mp3","audioPreset":"drill_dark","downloadFileName":"On dance c'est tout.wav","fileSize":"35 MB","featured":false,"likes":92,"plays":2114,"creemUrl":"https://www.creem.io/payment/prod_1wHiZb8BEU0u4AZdNUiKLt","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1wHiZb8BEU0u4AZdNUiKLt","price":2,"status":"released","trackId":"d6c629cc-50eb-49cc-9866-67461ec3da31","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20dance%20c'est%20tout.mp3"}],"stemTrackIds":["d6c629cc-50eb-49cc-9866-67461ec3da31"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/On%20dance%20c'est%20tout.mp3","artist":"FALLEN 75 FRANCE","views":2114},{"id":"7654c940-09bc-494b-bb07-171a70164719","title":"Now you came back","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":131,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_174402.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Now%20you%20came%20back.mp3","audioPreset":"drill_dark","downloadFileName":"Now you came back.wav","fileSize":"35 MB","featured":false,"likes":309,"plays":942,"creemUrl":"https://www.creem.io/payment/prod_192ONnZmYyUtMt5DQV1iDg","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_192ONnZmYyUtMt5DQV1iDg","price":2,"status":"released","trackId":"7654c940-09bc-494b-bb07-171a70164719","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Now%20you%20came%20back.mp3"}],"stemTrackIds":["7654c940-09bc-494b-bb07-171a70164719"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Now%20you%20came%20back.mp3","artist":"FALLEN 75 FRANCE","views":942},{"id":"028221cf-370d-4d06-8932-071705145ddd","title":"Nos levres à minuit","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":132,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_165255.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nos%20levres%20%C3%A0%20minuit.mp3","audioPreset":"drill_dark","downloadFileName":"Nos levres à minuit.wav","fileSize":"35 MB","featured":false,"likes":281,"plays":2650,"creemUrl":"https://www.creem.io/payment/prod_3jykUsSXpvVZPIDl5eglLQ","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3jykUsSXpvVZPIDl5eglLQ","price":2,"status":"released","trackId":"028221cf-370d-4d06-8932-071705145ddd","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nos%20levres%20%C3%A0%20minuit.mp3"}],"stemTrackIds":["028221cf-370d-4d06-8932-071705145ddd"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Nos%20levres%20%C3%A0%20minuit.mp3","artist":"FALLEN 75 FRANCE","views":2650},{"id":"1d68247f-074c-46ba-98f6-c37f05fafdfa","title":"Mon coeur battait pour toi","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":133,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132252.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Mon%20coeur%20battait%20pour%20toi.mp3","audioPreset":"drill_dark","downloadFileName":"Mon coeur battait pour toi.wav","fileSize":"35 MB","featured":false,"likes":227,"plays":2270,"creemUrl":"https://www.creem.io/payment/prod_7fHsxRtneAIVOIpVSEyyby","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7fHsxRtneAIVOIpVSEyyby","price":2,"status":"released","trackId":"1d68247f-074c-46ba-98f6-c37f05fafdfa","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Mon%20coeur%20battait%20pour%20toi.mp3"}],"stemTrackIds":["1d68247f-074c-46ba-98f6-c37f05fafdfa"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Mon%20coeur%20battait%20pour%20toi.mp3","artist":"FALLEN 75 FRANCE","views":2270},{"id":"f41a34f0-9fd0-48f7-b215-848ca5938e35","title":"Midnight in paris","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":134,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"/covers/image_20261204_132256.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Midnight%20in%20paris.mp3","audioPreset":"drill_dark","downloadFileName":"Midnight in paris.wav","fileSize":"35 MB","featured":false,"likes":147,"plays":1392,"creemUrl":"https://www.creem.io/payment/prod_19lqmTetKcGbOYQJfoWKik","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_19lqmTetKcGbOYQJfoWKik","price":2,"status":"released","trackId":"f41a34f0-9fd0-48f7-b215-848ca5938e35","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Midnight%20in%20paris.mp3"}],"stemTrackIds":["f41a34f0-9fd0-48f7-b215-848ca5938e35"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Midnight%20in%20paris.mp3","artist":"FALLEN 75 FRANCE","views":1392},{"id":"6c0c5868-0d42-4994-a98d-40daa59dfd1a","title":"Les mots qu'on a pas dit","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":135,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132256_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Les%20mots%20qu'on%20a%20pas%20dit.mp3","audioPreset":"drill_dark","downloadFileName":"Les mots qu'on a pas dit.wav","fileSize":"35 MB","featured":false,"likes":275,"plays":1436,"creemUrl":"https://www.creem.io/payment/prod_1KmQl7qBwEC4fZrZPFA0ef","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1KmQl7qBwEC4fZrZPFA0ef","price":2,"status":"released","trackId":"6c0c5868-0d42-4994-a98d-40daa59dfd1a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Les%20mots%20qu'on%20a%20pas%20dit.mp3"}],"stemTrackIds":["6c0c5868-0d42-4994-a98d-40daa59dfd1a"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Les%20mots%20qu'on%20a%20pas%20dit.mp3","artist":"FALLEN 75 FRANCE","views":1436},{"id":"94ed6c71-15eb-45f7-a538-68a2523832b4","title":"L'amour n'est qu'illusion","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":136,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132251_3.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/L'amour%20n'est%20qu'illusion.mp3","audioPreset":"drill_dark","downloadFileName":"L'amour n'est qu'illusion.wav","fileSize":"35 MB","featured":false,"likes":329,"plays":536,"creemUrl":"https://www.creem.io/payment/prod_2o4stZRNHpGQtwzlwEqPBd","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2o4stZRNHpGQtwzlwEqPBd","price":2,"status":"released","trackId":"94ed6c71-15eb-45f7-a538-68a2523832b4","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/L'amour%20n'est%20qu'illusion.mp3"}],"stemTrackIds":["94ed6c71-15eb-45f7-a538-68a2523832b4"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/L'amour%20n'est%20qu'illusion.mp3","artist":"FALLEN 75 FRANCE","views":536},{"id":"c51a56fc-4665-4dab-975d-fae0f972221b","title":"Jai ecrit ton nom partout","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":137,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Jai%20ecrit%20ton%20nom%20partout.mp3","audioPreset":"drill_dark","downloadFileName":"Jai ecrit ton nom partout.wav","fileSize":"35 MB","featured":false,"likes":99,"plays":1895,"creemUrl":"https://www.creem.io/payment/prod_3L4IuzE1e9U3Tl62MKYCWs","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_3L4IuzE1e9U3Tl62MKYCWs","price":2,"status":"released","trackId":"c51a56fc-4665-4dab-975d-fae0f972221b","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Jai%20ecrit%20ton%20nom%20partout.mp3"}],"stemTrackIds":["c51a56fc-4665-4dab-975d-fae0f972221b"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Jai%20ecrit%20ton%20nom%20partout.mp3","artist":"FALLEN 75 FRANCE","views":1895},{"id":"3b81dd88-a76b-4464-baca-1d548a6dca7a","title":"I saw you dancing","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":138,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"/covers/image_20261204_132315.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/I%20saw%20you%20dancing.mp3","audioPreset":"drill_dark","downloadFileName":"I saw you dancing.wav","fileSize":"35 MB","featured":false,"likes":71,"plays":577,"creemUrl":"https://www.creem.io/payment/prod_20H4fnK8d6aAzBwJTw3ggE","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_20H4fnK8d6aAzBwJTw3ggE","price":2,"status":"released","trackId":"3b81dd88-a76b-4464-baca-1d548a6dca7a","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/I%20saw%20you%20dancing.mp3"}],"stemTrackIds":["3b81dd88-a76b-4464-baca-1d548a6dca7a"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/I%20saw%20you%20dancing.mp3","artist":"FALLEN 75 FRANCE","views":577},{"id":"87ba5ec0-b0be-407a-88a4-77a9b0822539","title":"Hearthbeat à paris","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":139,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_170828.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Hearthbeat%20%C3%A0%20paris.mp3","audioPreset":"drill_dark","downloadFileName":"Hearthbeat à paris.wav","fileSize":"35 MB","featured":false,"likes":181,"plays":2090,"creemUrl":"https://www.creem.io/payment/prod_7axDEdObXRqb3yvIAhVUXE","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_7axDEdObXRqb3yvIAhVUXE","price":2,"status":"released","trackId":"87ba5ec0-b0be-407a-88a4-77a9b0822539","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Hearthbeat%20%C3%A0%20paris.mp3"}],"stemTrackIds":["87ba5ec0-b0be-407a-88a4-77a9b0822539"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Hearthbeat%20%C3%A0%20paris.mp3","artist":"FALLEN 75 FRANCE","views":2090},{"id":"f9a78a7b-ee96-48e1-8a4b-8bc5925ad143","title":"Etoile de paris","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160239.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Etoile%20de%20paris.mp3","audioPreset":"drill_dark","downloadFileName":"Etoile de paris.wav","fileSize":"35 MB","featured":false,"likes":183,"plays":3397,"creemUrl":"https://www.creem.io/payment/prod_4YD2yxVyOFMhDevm3aCnOF","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4YD2yxVyOFMhDevm3aCnOF","price":2,"status":"released","trackId":"f9a78a7b-ee96-48e1-8a4b-8bc5925ad143","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Etoile%20de%20paris.mp3"}],"stemTrackIds":["f9a78a7b-ee96-48e1-8a4b-8bc5925ad143"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Etoile%20de%20paris.mp3","artist":"FALLEN 75 FRANCE","views":3397},{"id":"0f154a2b-a97a-463c-8b31-7077388f7c1f","title":"Dardih chawi","description":"HQ Studio Master • 320kbps","status":"released","category":"instrumentale","type":"instrumental","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":141,"key":"D Minor","tags":["Released","Instrumentale","Studio Master","Instrumental"],"coverImage":"/covers/image_20261204_132320.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3","audioPreset":"drill_dark","downloadFileName":"Dardih chawi Instrumental.wav","fileSize":"35 MB","featured":false,"likes":239,"plays":1906,"creemUrl":"https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5","creemLabel":"MP3 License","creemInstrumentalUrl":"https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5","price":2,"status":"released","trackId":"0f154a2b-a97a-463c-8b31-7077388f7c1f","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5","price":30,"status":"unreleased","trackId":"0f154a2b-a97a-463c-8b31-7077388f7c1f","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3"}],"stemTrackIds":["0f154a2b-a97a-463c-8b31-7077388f7c1f"],"instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3","releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3","artist":"FALLEN 75 FRANCE","views":1906},{"id":"5a3299e3-e29a-45a7-b4d4-5930bf6b161f","title":"Dance dance encore","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":142,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132314_3.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20dance%20encore.mp3","audioPreset":"drill_dark","downloadFileName":"Dance dance encore.wav","fileSize":"35 MB","featured":false,"likes":288,"plays":2051,"creemUrl":"https://www.creem.io/payment/prod_5hj5R6zpE19Y7pLxcltebp","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5hj5R6zpE19Y7pLxcltebp","price":2,"status":"released","trackId":"5a3299e3-e29a-45a7-b4d4-5930bf6b161f","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20dance%20encore.mp3"}],"stemTrackIds":["5a3299e3-e29a-45a7-b4d4-5930bf6b161f"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20dance%20encore.mp3","artist":"FALLEN 75 FRANCE","views":2051},{"id":"d8765a82-7c5f-42f2-b93a-1bf3641faeb8","title":"Dance avec moi ce soir","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":143,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_144109.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20avec%20moi%20ce%20soir.mp3","audioPreset":"drill_dark","downloadFileName":"Dance avec moi ce soir.wav","fileSize":"35 MB","featured":false,"likes":149,"plays":3492,"creemUrl":"https://www.creem.io/payment/prod_6BjcWdew3KBwICJGtzWvX2","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6BjcWdew3KBwICJGtzWvX2","price":2,"status":"released","trackId":"d8765a82-7c5f-42f2-b93a-1bf3641faeb8","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20avec%20moi%20ce%20soir.mp3"}],"stemTrackIds":["d8765a82-7c5f-42f2-b93a-1bf3641faeb8"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dance%20avec%20moi%20ce%20soir.mp3","artist":"FALLEN 75 FRANCE","views":3492},{"id":"f047d802-ee11-4cb1-b97e-357d2fb77796","title":"Cette nuit est à nous","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":144,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132315_2.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Cette%20nuit%20est%20%C3%A0%20nous.mp3","audioPreset":"drill_dark","downloadFileName":"Cette nuit est à nous.wav","fileSize":"35 MB","featured":false,"likes":175,"plays":2401,"creemUrl":"https://www.creem.io/payment/prod_62l9MCkv9JwvdySKkWh4TF","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_62l9MCkv9JwvdySKkWh4TF","price":2,"status":"released","trackId":"f047d802-ee11-4cb1-b97e-357d2fb77796","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Cette%20nuit%20est%20%C3%A0%20nous.mp3"}],"stemTrackIds":["f047d802-ee11-4cb1-b97e-357d2fb77796"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Cette%20nuit%20est%20%C3%A0%20nous.mp3","artist":"FALLEN 75 FRANCE","views":2401},{"id":"c94183e8-5cec-4da9-95dd-31bae7676aef","title":"C'est une evidence","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":145,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132314_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20une%20evidence.mp3","audioPreset":"drill_dark","downloadFileName":"C'est une evidence.wav","fileSize":"35 MB","featured":false,"likes":314,"plays":3415,"creemUrl":"https://www.creem.io/payment/prod_6IPfvX1TzkpAfda1TmEOAg","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6IPfvX1TzkpAfda1TmEOAg","price":2,"status":"released","trackId":"c94183e8-5cec-4da9-95dd-31bae7676aef","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20une%20evidence.mp3"}],"stemTrackIds":["c94183e8-5cec-4da9-95dd-31bae7676aef"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20une%20evidence.mp3","artist":"FALLEN 75 FRANCE","views":3415},{"id":"60494531-d6d1-4796-95d1-ddec2cf89c9e","title":"C'est plus fort que l'amour","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":146,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180804.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20plus%20fort%20que%20l'amour.mp3","audioPreset":"drill_dark","downloadFileName":"C'est plus fort que l'amour.wav","fileSize":"35 MB","featured":false,"likes":86,"plays":654,"creemUrl":"https://www.creem.io/payment/prod_1lVIO3G270kuHMy1XWgEH3","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_1lVIO3G270kuHMy1XWgEH3","price":2,"status":"released","trackId":"60494531-d6d1-4796-95d1-ddec2cf89c9e","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20plus%20fort%20que%20l'amour.mp3"}],"stemTrackIds":["60494531-d6d1-4796-95d1-ddec2cf89c9e"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/C'est%20plus%20fort%20que%20l'amour.mp3","artist":"FALLEN 75 FRANCE","views":654},{"id":"886ef61c-0a45-4931-93c7-9e6f301636c4","title":"Blackboard heart","description":"HQ Studio Master • 320kbps","status":"released","category":"anglais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":147,"key":"D Minor","tags":["Released","Anglais","Studio Master"],"coverImage":"/covers/image_20261204_132315_1.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Blackboeard%20heart.mp3","audioPreset":"drill_dark","downloadFileName":"Blackboeard heart.wav","fileSize":"35 MB","featured":false,"likes":284,"plays":694,"creemUrl":"https://www.creem.io/payment/prod_4g5hLT2q1T9QhD0AyB2YkA","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_4g5hLT2q1T9QhD0AyB2YkA","price":2,"status":"released","trackId":"886ef61c-0a45-4931-93c7-9e6f301636c4","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Blackboeard%20heart.mp3"}],"stemTrackIds":["886ef61c-0a45-4931-93c7-9e6f301636c4"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Blackboeard%20heart.mp3","artist":"FALLEN 75 FRANCE","views":694},{"id":"f9e98d32-f785-4bbb-94d7-011e73ccd67c","title":"Aux caraibes avec toi","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":148,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/image_20261204_132314.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Aux%20caraibes%20avec%20toi.mp3","audioPreset":"drill_dark","downloadFileName":"Aux caraibes avec toi.wav","fileSize":"35 MB","featured":false,"likes":314,"plays":2855,"creemUrl":"https://www.creem.io/payment/prod_2NraVUv9wPnFi1s8hyegfH","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2NraVUv9wPnFi1s8hyegfH","price":2,"status":"released","trackId":"f9e98d32-f785-4bbb-94d7-011e73ccd67c","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Aux%20caraibes%20avec%20toi.mp3"}],"stemTrackIds":["f9e98d32-f785-4bbb-94d7-011e73ccd67c"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Aux%20caraibes%20avec%20toi.mp3","artist":"FALLEN 75 FRANCE","views":2855},{"id":"4e9f91ab-cf0f-4a51-a1ce-f0a855591a10","title":"Alors comme t'es partie","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":149,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"/covers/image_20261204_132314_2.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Alors%20comme%20t'es%20partie.mp3","audioPreset":"drill_dark","downloadFileName":"Alors comme t'es partie.wav","fileSize":"35 MB","featured":false,"likes":333,"plays":2442,"creemUrl":"https://www.creem.io/payment/prod_6gqIUjcjvl3om89mBvO2Bk","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_6gqIUjcjvl3om89mBvO2Bk","price":2,"status":"released","trackId":"4e9f91ab-cf0f-4a51-a1ce-f0a855591a10","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Alors%20comme%20t'es%20partie.mp3"}],"stemTrackIds":["4e9f91ab-cf0f-4a51-a1ce-f0a855591a10"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Alors%20comme%20t'es%20partie.mp3","artist":"FALLEN 75 FRANCE","views":2442},{"id":"track_back_to_the_fire","title":"Back to the fire","description":"HQ Studio Master • 320kbps","status":"unreleased","category":"anglais","type":"vocal","price":15,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":140,"key":"D Minor","tags":["Inédite","Unreleased","Anglais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_164614.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire.mp3","audioPreset":"drill_dark","downloadFileName":"Back to the fire.wav","fileSize":"45 MB","featured":false,"likes":176,"plays":1620,"creemUrl":"https://www.creem.io/payment/prod_5eXITxgiNTnAtslE5PQwuF","creemLabel":"WAV License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_5eXITxgiNTnAtslE5PQwuF","price":15,"status":"unreleased","trackId":"track_back_to_the_fire","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire.mp3"},{"type":"instrumental","label":"Instrumental","url":"https://www.creem.io/payment/prod_7POl4XOaEOq36jSUkEmx2F","price":30,"status":"unreleased","trackId":"track_back_to_the_fire","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(instrumental).mp3"},{"type":"acapella","label":"Acapella","url":"https://www.creem.io/payment/prod_2xzDHfEkjxwa9jCf9MIBQu","price":5,"status":"unreleased","trackId":"track_back_to_the_fire","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(Acapella).mp3"}],"stemTrackIds":["track_back_to_the_fire"],"creemInstrumentalUrl":"https://www.creem.io/payment/prod_7POl4XOaEOq36jSUkEmx2F","creemAcapellaUrl":"https://www.creem.io/payment/prod_2xzDHfEkjxwa9jCf9MIBQu","creemStemsMidiUrl":"https://www.creem.io/payment/prod_45gfsQg1JuHjq6mTUpxpFq","releasedPreviewUrl":"","instrumentalPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(instrumental).mp3","acapellaPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(Acapella).mp3","artist":"FALLEN 75 FRANCE","views":1620},{"id":"track_mon_amour_a_paris","title":"Mon amour à Paris","description":"HQ Studio Master • 320kbps","status":"released","category":"francais","type":"vocal","price":2,"mp3Price":2,"wavPrice":15,"currency":"$","bpm":135,"key":"D Minor","tags":["Released","Francais","Studio Master"],"coverImage":"https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_195006.jpg","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Mon%20amour%20%C3%A0%20Paris.mp3","audioPreset":"drill_dark","downloadFileName":"Mon amour à Paris.wav","fileSize":"35 MB","featured":false,"likes":264,"plays":2310,"creemUrl":"https://www.creem.io/payment/prod_2aIo4NpdGx6Wd8J2mPcrJ4","creemLabel":"MP3 License","stems":[{"type":"chanson","label":"Song","url":"https://www.creem.io/payment/prod_2aIo4NpdGx6Wd8J2mPcrJ4","price":2,"status":"released","trackId":"track_mon_amour_a_paris","audioPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Mon%20amour%20%C3%A0%20Paris.mp3"}],"stemTrackIds":["track_mon_amour_a_paris"],"releasedPreviewUrl":"https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Mon%20amour%20%C3%A0%20Paris.mp3","artist":"FALLEN 75 FRANCE","views":2310}];

const STOREFRONT_HTML: string = "<!doctype html><html lang=\"en\"><head><meta charset=\"UTF-8\"><title>FALLEN75</title><meta http-equiv=\"refresh\" content=\"0;url=/\"></head><body>Redirecting to FALLEN75...</body></html>";

const ADMIN_HTML: string = "<!doctype html><html lang=\"fr\"><head><meta charset=\"UTF-8\"><title>FALLEN75 Edition</title><meta http-equiv=\"refresh\" content=\"0;url=/?admin=1\"></head><body>Redirecting to FALLEN75 Edition...</body></html>";

// -------------------------------------------------------------
// HELPER: KV Storage Resolver
// -------------------------------------------------------------
function getKV(env: Env): any | null {
  return (
    env.KV ||
    env.FALLEN_KV ||
    env.STATS_KV ||
    env.MUSIC_KV ||
    env.FALLEN75_KV ||
    null
  );
}

// -------------------------------------------------------------
// HELPER: Client IP Extractor
// -------------------------------------------------------------
function getClientIp(request: Request): string {
  return (
    request.headers.get('cf-connecting-ip') ||
    request.headers.get('x-real-ip') ||
    request.headers.get('x-forwarded-for')?.split(',')[0].trim() ||
    '127.0.0.1'
  );
}

// -------------------------------------------------------------
// HELPER: Deterministic Baseline for plays & likes
// -------------------------------------------------------------
function getBaseline(id: string, title: string = '') {
  let hash = 0;
  const str = (id || '') + (title || '');
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  const abs = Math.abs(hash);
  const plays = 400 + (abs % 3100); // 400 to 3500
  const likes = 30 + (abs % 320);   // 30 to 350
  return { plays, likes };
}

// -------------------------------------------------------------
// HELPER: Fetch Track Stats from KV
// -------------------------------------------------------------
async function getTrackStats(
  kv: any,
  trackId: string,
  defaultPlays: number,
  defaultLikes: number
): Promise<{ plays: number; likes: number }> {
  if (!kv) {
    return { plays: defaultPlays, likes: defaultLikes };
  }

  try {
    const [pVal, lVal] = await Promise.all([
      kv.get('track:' + trackId + ':plays'),
      kv.get('track:' + trackId + ':likes'),
    ]);

    const plays = pVal !== null ? parseInt(pVal, 10) : defaultPlays;
    const likes = lVal !== null ? parseInt(lVal, 10) : defaultLikes;

    console.log(
      '[KV COUNTER] getTrackStats trackId=' +
        trackId +
        ' -> plays=' +
        plays +
        ' likes=' +
        likes
    );

    return {
      plays: isNaN(plays) ? defaultPlays : plays,
      likes: isNaN(likes) ? defaultLikes : likes,
    };
  } catch (err) {
    console.warn('[KV COUNTER] Error reading KV for track ' + trackId + ':', err);
    return { plays: defaultPlays, likes: defaultLikes };
  }
}

// -------------------------------------------------------------
// HELPER: Increment Track Play Counter (+1)
// -------------------------------------------------------------
async function incrementTrackPlays(
  kv: any,
  env: Env,
  trackId: string,
  baselinePlays: number
): Promise<number> {
  let currentPlays = baselinePlays;

  if (kv) {
    try {
      const pVal = await kv.get('track:' + trackId + ':plays');
      if (pVal !== null) {
        currentPlays = parseInt(pVal, 10);
      }
      currentPlays = (isNaN(currentPlays) ? baselinePlays : currentPlays) + 1;
      await kv.put('track:' + trackId + ':plays', currentPlays.toString());
      console.log(
        '[KV COUNTER] +1 PLAY for track=' +
          trackId +
          ' -> new total=' +
          currentPlays
      );
    } catch (err) {
      console.error('[KV COUNTER] Failed to put plays in KV:', err);
      currentPlays++;
    }
  } else {
    currentPlays++;
  }

  // Fallback to D1 Database if configured
  if (env.DB) {
    try {
      await env.DB.prepare(
        'UPDATE tracks SET views = COALESCE(views, 0) + 1, plays = COALESCE(plays, 0) + 1 WHERE id = ? OR slug = ?'
      )
        .bind(trackId, trackId)
        .run();
    } catch (e) {
      // silent D1 fallback error
    }
  }

  return currentPlays;
}

// -------------------------------------------------------------
// HELPER: Toggle / Increment Track Likes (IP Deduplication)
// -------------------------------------------------------------
async function toggleTrackLike(
  kv: any,
  env: Env,
  trackId: string,
  clientIp: string,
  baselineLikes: number,
  delta: number = 1
): Promise<{ likes: number; liked: boolean }> {
  let currentLikes = baselineLikes;
  let liked = true;

  if (kv) {
    try {
      const ipKey = 'like:' + trackId + ':' + clientIp;
      const alreadyLiked = await kv.get(ipKey);

      const lVal = await kv.get('track:' + trackId + ':likes');
      if (lVal !== null) {
        currentLikes = parseInt(lVal, 10);
      }
      currentLikes = isNaN(currentLikes) ? baselineLikes : currentLikes;

      if (delta > 0 && alreadyLiked) {
        // User already liked this track from this IP
        console.log(
          '[KV COUNTER] Track ' +
            trackId +
            ' already liked by IP ' +
            clientIp +
            ' -> ignoring duplicate'
        );
        return { likes: currentLikes, liked: true };
      }

      if (delta < 0) {
        currentLikes = Math.max(0, currentLikes - 1);
        await kv.delete(ipKey);
        liked = false;
      } else {
        currentLikes += 1;
        await kv.put(ipKey, '1', { expirationTtl: 86400 * 365 });
        liked = true;
      }

      await kv.put('track:' + trackId + ':likes', currentLikes.toString());
      console.log(
        '[KV COUNTER] LIKE track=' +
          trackId +
          ' from IP=' +
          clientIp +
          ' -> new likes=' +
          currentLikes +
          ' (liked=' +
          liked +
          ')'
      );
    } catch (err) {
      console.error('[KV COUNTER] Failed to toggle like in KV:', err);
      currentLikes += delta > 0 ? 1 : -1;
    }
  } else {
    currentLikes += delta > 0 ? 1 : -1;
  }

  // Fallback to D1 Database if configured
  if (env.DB) {
    try {
      await env.DB.prepare(
        'UPDATE tracks SET likes = MAX(0, COALESCE(likes, 0) + ?) WHERE id = ? OR slug = ?'
      )
        .bind(delta, trackId, trackId)
        .run();
    } catch (e) {
      // silent D1 fallback error
    }
  }

  return { likes: currentLikes, liked };
}

// -------------------------------------------------------------
// SEO HELPER: Generate Google-Compliant Sitemap XML
// -------------------------------------------------------------
function generateSitemapXml(tracks: any[]): string {
  const now = new Date().toISOString();
  let xml = '<?xml version="1.0" encoding="UTF-8"?>\n';
  xml += '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"\n';
  xml += '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n';

  // Homepage
  xml += '  <url>\n';
  xml += '    <loc>https://fallen75.com/</loc>\n';
  xml += '    <lastmod>' + now + '</lastmod>\n';
  xml += '    <changefreq>daily</changefreq>\n';
  xml += '    <priority>1.0</priority>\n';
  xml += '  </url>\n';

  for (const t of tracks) {
    const slug = t.slug || t.id;
    const cover =
      t.coverImage ||
      t.cover ||
      'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=1200';
    xml += '  <url>\n';
    xml += '    <loc>https://fallen75.com/#track-' + encodeURIComponent(slug) + '</loc>\n';
    xml += '    <lastmod>' + now + '</lastmod>\n';
    xml += '    <changefreq>weekly</changefreq>\n';
    xml += '    <priority>0.8</priority>\n';
    xml += '    <image:image>\n';
    xml += '      <image:loc>' + cover + '</image:loc>\n';
    xml += '      <image:title>' + (t.title || 'Studio Master Beat').replace(/&/g, '&amp;') + '</image:title>\n';
    xml += '    </image:image>\n';
    xml += '  </url>\n';
  }

  xml += '</urlset>';
  return xml;
}

export default {
  async fetch(request: Request, env: Env, ctx: any): Promise<Response> {
    const url = new URL(request.url);
    const pathname = url.pathname;
    const kv = getKV(env);
    const clientIp = getClientIp(request);

    // Global CORS headers
    const corsHeaders: Record<string, string> = {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, x-admin-key, Range',
      'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges, etag',
    };

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    // -------------------------------------------------------------
    // SEO Route: /robots.txt
    // -------------------------------------------------------------
    if (pathname === '/robots.txt') {
      const robots =
        'User-agent: *\n' +
        'Allow: /\n' +
        'Disallow: /admin\n' +
        'Disallow: /api/\n\n' +
        'Sitemap: https://fallen75.com/sitemap.xml\n';
      return new Response(robots, {
        status: 200,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'Cache-Control': 'public, max-age=86400',
        },
      });
    }

    // -------------------------------------------------------------
    // SEO Route: /sitemap.xml
    // -------------------------------------------------------------
    if (pathname === '/sitemap.xml') {
      const sitemap = generateSitemapXml(CATALOG_TRACKS);
      return new Response(sitemap, {
        status: 200,
        headers: {
          'Content-Type': 'application/xml; charset=utf-8',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    // Helper for normalizing titles (no accents, lowercase) and persisting Admin state in D1 + R2 + KV
    const normalizeWorkerTitle = (s?: string): string =>
      (s || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/['’`]/g, "'")
        .replace(/\s+/g, ' ')
        .trim();

    const R2_PERSISTENT_DATA_KEY = '_admin/data.json';
    const D1_PERSISTENT_DATA_KEY = 'catalog_data_v1';

    interface WorkerAdminState {
      overrides: Record<string, any>;
      deletedIds: string[];
      updatedAt?: string;
      r2DataExists?: boolean;
      d1DataExists?: boolean;
    }

    const mergeTrackOverrideEntry = (prev: any, next: any): any => {
      if (!prev || typeof prev !== 'object') return next;
      if (!next || typeof next !== 'object') return prev;
      const prevTs = prev.updatedAt ? Date.parse(String(prev.updatedAt)) : 0;
      const nextTs = next.updatedAt ? Date.parse(String(next.updatedAt)) : 0;
      // Keep newer entry on top while never silently dropping valid fields from older entry
      const older = nextTs && prevTs && prevTs > nextTs ? next : prev;
      const newer = nextTs && prevTs && prevTs > nextTs ? prev : next;
      return {
        ...older,
        ...newer,
        coverImage: newer.coverImage || older.coverImage || '',
        audioPreviewUrl: newer.audioPreviewUrl || older.audioPreviewUrl || '',
        instrumentalPreviewUrl:
          newer.instrumentalPreviewUrl !== undefined
            ? newer.instrumentalPreviewUrl
            : older.instrumentalPreviewUrl,
        acapellaPreviewUrl:
          newer.acapellaPreviewUrl !== undefined
            ? newer.acapellaPreviewUrl
            : older.acapellaPreviewUrl,
        creemUrl: newer.creemUrl !== undefined ? newer.creemUrl : older.creemUrl,
        creemInstrumentalUrl:
          newer.creemInstrumentalUrl !== undefined
            ? newer.creemInstrumentalUrl
            : older.creemInstrumentalUrl,
        creemAcapellaUrl:
          newer.creemAcapellaUrl !== undefined
            ? newer.creemAcapellaUrl
            : older.creemAcapellaUrl,
        creemStemsMidiUrl:
          newer.creemStemsMidiUrl !== undefined
            ? newer.creemStemsMidiUrl
            : older.creemStemsMidiUrl,
        stems:
          Array.isArray(newer.stems) && newer.stems.length > 0 ? newer.stems : older.stems,
        catalogSection:
          newer.catalogSection !== undefined ? newer.catalogSection : older.catalogSection,
        updatedAt: newer.updatedAt || older.updatedAt,
      };
    };

    const readWorkerAdminState = async (): Promise<WorkerAdminState> => {
      const mergedOverrides: Record<string, any> = {};
      const deletedSet = new Set<string>();
      let latestUpdatedAt = '';
      let r2DataExists = false;
      let d1DataExists = false;

      const absorbOverride = (key: string, val: any) => {
        if (!key || !val || typeof val !== 'object') return;
        mergedOverrides[key] = mergeTrackOverrideEntry(mergedOverrides[key], val);
      };

      const mergeStateObj = (parsed: any) => {
        if (!parsed || typeof parsed !== 'object') return;
        if (parsed.updatedAt && String(parsed.updatedAt) > latestUpdatedAt) {
          latestUpdatedAt = String(parsed.updatedAt);
        }
        if (parsed.overrides && typeof parsed.overrides === 'object') {
          for (const [k, v] of Object.entries(parsed.overrides)) {
            absorbOverride(k, v);
          }
        } else if (!Array.isArray(parsed.deletedIds) && !Array.isArray(parsed.tracks)) {
          for (const [k, v] of Object.entries(parsed)) {
            absorbOverride(k, v);
          }
        }
        // Also ingest full tracks[] snapshot from persistent _admin/data.json
        if (Array.isArray(parsed.tracks)) {
          for (const t of parsed.tracks) {
            if (t && t.id && (t.adminModified || !CATALOG_TRACKS.some((c) => c.id === t.id))) {
              absorbOverride(String(t.id), t);
              const norm = normalizeWorkerTitle(t.title);
              if (norm) absorbOverride(`title:${norm}`, t);
            }
          }
        }
        if (Array.isArray(parsed.deletedIds)) {
          for (const d of parsed.deletedIds) {
            if (typeof d === 'string' && d) deletedSet.add(d);
          }
        }
      };

      // 1. Legacy Cloudflare KV if bound
      if (kv) {
        try {
          const rawLegacy = await kv.get('admin_track_overrides_v1');
          if (rawLegacy) mergeStateObj(JSON.parse(rawLegacy));
        } catch {}
        try {
          const rawState = await kv.get('admin_state_v1');
          if (rawState) mergeStateObj(JSON.parse(rawState));
        } catch {}
      }

      // 2. Legacy Cloudflare R2 (_admin/admin_state_v1.json) - preserves ALL prior live Edition edits
      if (env.R2_BUCKET && typeof env.R2_BUCKET.get === 'function') {
        try {
          const obj = await env.R2_BUCKET.get('_admin/admin_state_v1.json');
          if (obj) {
            const text = await obj.text();
            if (text) mergeStateObj(JSON.parse(text));
          }
        } catch {}
      }

      // 3. Legacy Cloudflare D1 (admin_state_v1) - preserves ALL prior live Edition edits
      if (env.DB && typeof env.DB.prepare === 'function') {
        try {
          await env.DB.prepare(
            'CREATE TABLE IF NOT EXISTS admin_store (key TEXT PRIMARY KEY, value TEXT, updatedAt TEXT)'
          ).run();
          const row = await env.DB.prepare(
            "SELECT value FROM admin_store WHERE key = 'admin_state_v1'"
          ).first();
          if (row && row.value) {
            mergeStateObj(JSON.parse(String(row.value)));
          }
        } catch {}
      }

      // 4. Persistent Cloudflare D1 full catalog snapshot (catalog_data_v1)
      if (env.DB && typeof env.DB.prepare === 'function') {
        try {
          const row = await env.DB.prepare('SELECT value FROM admin_store WHERE key = ?')
            .bind(D1_PERSISTENT_DATA_KEY)
            .first();
          if (row && row.value) {
            d1DataExists = true;
            mergeStateObj(JSON.parse(String(row.value)));
          }
        } catch {}
      }

      // 5. PRIMARY Persistent Cloudflare R2 file (_admin/data.json) — survives EVERY deploy
      if (env.R2_BUCKET && typeof env.R2_BUCKET.get === 'function') {
        try {
          const obj = await env.R2_BUCKET.get(R2_PERSISTENT_DATA_KEY);
          if (obj) {
            r2DataExists = true;
            const text = await obj.text();
            if (text) mergeStateObj(JSON.parse(text));
          }
        } catch {}
      }

      return {
        overrides: mergedOverrides,
        deletedIds: Array.from(deletedSet),
        updatedAt: latestUpdatedAt || undefined,
        r2DataExists,
        d1DataExists,
      };
    };

    const buildPersistentSnapshotTracks = (state: WorkerAdminState): any[] => {
      const overrides = state.overrides || {};
      const deletedSet = new Set<string>(state.deletedIds || []);
      deletedSet.delete('d8671a4f-0327-48fd-a9ff-c826f6fa2982');
      deletedSet.delete('title:chasing the horizon');
      deletedSet.delete('base:chasing the horizon');

      const visibleCatalog = CATALOG_TRACKS.filter((rawTrack) => {
        if (!rawTrack || !rawTrack.id) return false;
        const normTitle = normalizeWorkerTitle(rawTrack.title);
        if (deletedSet.has(rawTrack.id) || (normTitle && deletedSet.has(`title:${normTitle}`))) {
          return false;
        }
        return true;
      });

      const catalogIdSet = new Set<string>(CATALOG_TRACKS.map((t) => t.id));
      const catalogNormTitleSet = new Set<string>(
        CATALOG_TRACKS.map((t) => normalizeWorkerTitle(t.title)).filter(Boolean)
      );
      const customAddedTracks: any[] = [];
      for (const [key, ov] of Object.entries(overrides)) {
        if (
          !key.startsWith('title:') &&
          !key.startsWith('base:') &&
          ov &&
          ov.id &&
          ov.title &&
          !catalogIdSet.has(ov.id)
        ) {
          const normOv = normalizeWorkerTitle(ov.title);
          if (
            (!normOv || !catalogNormTitleSet.has(normOv)) &&
            !deletedSet.has(ov.id) &&
            (!normOv || !deletedSet.has(`title:${normOv}`))
          ) {
            catalogIdSet.add(ov.id);
            if (normOv) catalogNormTitleSet.add(normOv);
            customAddedTracks.push({ ...ov, adminModified: true });
          }
        }
      }

      return [...customAddedTracks, ...visibleCatalog].map((rawTrack) => {
        const normTitle = normalizeWorkerTitle(rawTrack.title);
        const ov =
          overrides[rawTrack.id] ||
          (normTitle ? overrides[`title:${normTitle}`] : undefined);
        if (!ov) return rawTrack;
        return {
          ...rawTrack,
          ...ov,
          id: rawTrack.id,
          coverImage: ov.coverImage || rawTrack.coverImage || rawTrack.cover || '',
          audioPreviewUrl: ov.audioPreviewUrl || rawTrack.audioPreviewUrl || '',
          instrumentalPreviewUrl:
            ov.instrumentalPreviewUrl && String(ov.instrumentalPreviewUrl).trim()
              ? ov.instrumentalPreviewUrl
              : rawTrack.instrumentalPreviewUrl,
          acapellaPreviewUrl:
            ov.acapellaPreviewUrl && String(ov.acapellaPreviewUrl).trim()
              ? ov.acapellaPreviewUrl
              : rawTrack.acapellaPreviewUrl,
          releasedPreviewUrl:
            ov.releasedPreviewUrl && String(ov.releasedPreviewUrl).trim()
              ? ov.releasedPreviewUrl
              : rawTrack.releasedPreviewUrl,
          creemUrl: ov.creemUrl !== undefined ? ov.creemUrl : rawTrack.creemUrl,
          creemInstrumentalUrl:
            ov.creemInstrumentalUrl !== undefined
              ? ov.creemInstrumentalUrl
              : rawTrack.creemInstrumentalUrl,
          creemAcapellaUrl:
            ov.creemAcapellaUrl !== undefined
              ? ov.creemAcapellaUrl
              : rawTrack.creemAcapellaUrl,
          creemStemsMidiUrl:
            ov.creemStemsMidiUrl !== undefined
              ? ov.creemStemsMidiUrl
              : rawTrack.creemStemsMidiUrl,
          catalogSection:
            ov.catalogSection !== undefined ? ov.catalogSection : rawTrack.catalogSection,
          adminModified: true,
        };
      });
    };

    const writeWorkerAdminState = async (
      state: WorkerAdminState,
      fullTracksOverride?: any[]
    ): Promise<{ updatedAt: string; r2Saved: boolean; d1Saved: boolean; totalTracks: number }> => {
      const updatedAt = new Date().toISOString();
      const compactState = {
        version: 2,
        updatedAt,
        overrides: state.overrides || {},
        deletedIds: state.deletedIds || [],
      };
      const legacyJsonStr = JSON.stringify(compactState);

      // Build complete deploy-proof data.json snapshot with ALL tracks + overrides + deletedIds
      const snapshotTracks = fullTracksOverride || buildPersistentSnapshotTracks(state);
      const persistentDataFile = {
        version: 2,
        updatedAt,
        totalTracks: snapshotTracks.length,
        tracks: snapshotTracks,
        overrides: state.overrides || {},
        deletedIds: state.deletedIds || [],
      };
      const persistentJsonStr = JSON.stringify(persistentDataFile);

      let d1Saved = false;
      let r2Saved = false;

      // 1. Write BOTH legacy admin_state_v1 AND full catalog_data_v1 to Cloudflare D1
      if (env.DB && typeof env.DB.prepare === 'function') {
        try {
          await env.DB.prepare(
            'CREATE TABLE IF NOT EXISTS admin_store (key TEXT PRIMARY KEY, value TEXT, updatedAt TEXT)'
          ).run();
          await env.DB.prepare(
            "INSERT OR REPLACE INTO admin_store (key, value, updatedAt) VALUES ('admin_state_v1', ?, datetime('now'))"
          )
            .bind(legacyJsonStr)
            .run();
          await env.DB.prepare(
            'INSERT OR REPLACE INTO admin_store (key, value, updatedAt) VALUES (?, ?, datetime("now"))'
          )
            .bind(D1_PERSISTENT_DATA_KEY, persistentJsonStr)
            .run();
          d1Saved = true;
        } catch (err) {
          console.error('[Worker] Failed to save persistent data to D1:', err);
        }
      }

      // 2. Write BOTH legacy _admin/admin_state_v1.json AND PRIMARY _admin/data.json to Cloudflare R2
      if (env.R2_BUCKET && typeof env.R2_BUCKET.put === 'function') {
        try {
          await env.R2_BUCKET.put(R2_PERSISTENT_DATA_KEY, persistentJsonStr, {
            httpMetadata: { contentType: 'application/json' },
          });
          await env.R2_BUCKET.put('_admin/admin_state_v1.json', legacyJsonStr, {
            httpMetadata: { contentType: 'application/json' },
          });
          r2Saved = true;
        } catch (err) {
          console.error('[Worker] Failed to save _admin/data.json to R2:', err);
        }
      }

      // 3. Mirror to Cloudflare KV if bound
      if (kv) {
        try {
          await kv.put('admin_state_v1', legacyJsonStr);
          await kv.put('admin_track_overrides_v1', JSON.stringify(state.overrides || {}));
        } catch (err) {
          console.error('[Worker] Failed to save admin_state_v1 to KV:', err);
        }
      }

      return { updatedAt, r2Saved, d1Saved, totalTracks: snapshotTracks.length };
    };

    const saveWorkerOverride = async (trackObj: any): Promise<void> => {
      if (!trackObj || !trackObj.id) return;
      try {
        const state = await readWorkerAdminState();
        const nowIso = new Date().toISOString();
        const entry = {
          ...(state.overrides[trackObj.id] || {}),
          ...trackObj,
          adminModified: true,
          updatedAt: nowIso,
        };
        if (entry.coverImage && String(entry.coverImage).startsWith('blob:')) {
          delete entry.coverImage;
        }
        if (entry.audioPreviewUrl && String(entry.audioPreviewUrl).startsWith('blob:')) {
          delete entry.audioPreviewUrl;
        }
        if (entry.instrumentalPreviewUrl && String(entry.instrumentalPreviewUrl).startsWith('blob:')) {
          delete entry.instrumentalPreviewUrl;
        }
        if (entry.acapellaPreviewUrl && String(entry.acapellaPreviewUrl).startsWith('blob:')) {
          delete entry.acapellaPreviewUrl;
        }

        // Keep stems[] synchronized with top-level Creem URLs saved in Edition
        const rebuiltStems: any[] = [];
        const songUrl = String(entry.creemUrl || '').trim();
        const instrUrl = String(entry.creemInstrumentalUrl || '').trim();
        const acapUrl = String(entry.creemAcapellaUrl || '').trim();
        const priceNum = Number(entry.price);
        const songPrice =
          Number.isFinite(priceNum) && priceNum > 0
            ? priceNum
            : entry.status === 'unreleased'
            ? 15.0
            : 2.0;
        if (songUrl.startsWith('https://')) {
          rebuiltStems.push({
            type: 'chanson',
            label: 'Song',
            url: songUrl,
            price: songPrice,
            status: entry.status === 'unreleased' ? 'unreleased' : 'released',
            trackId: entry.id,
            audioPreviewUrl: entry.audioPreviewUrl || undefined,
          });
        }
        if (instrUrl.startsWith('https://')) {
          rebuiltStems.push({
            type: 'instrumental',
            label: 'Instrumental',
            url: instrUrl,
            price: 30.0,
            status: 'unreleased',
            trackId: entry.id,
            audioPreviewUrl: entry.instrumentalPreviewUrl || undefined,
          });
        }
        if (acapUrl.startsWith('https://')) {
          rebuiltStems.push({
            type: 'acapella',
            label: 'Acapella',
            url: acapUrl,
            price: 5.0,
            status: 'unreleased',
            trackId: entry.id,
            audioPreviewUrl: entry.acapellaPreviewUrl || undefined,
          });
        }
        if (rebuiltStems.length > 0) {
          entry.stems = rebuiltStems;
        }

        state.overrides[trackObj.id] = entry;
        const norm = normalizeWorkerTitle(entry.title || trackObj.title);
        if (norm) {
          state.overrides[`title:${norm}`] = entry;
        }
        // Ensure not marked as deleted
        state.deletedIds = (state.deletedIds || []).filter(
          (d) => d !== trackObj.id && (!norm || d !== `title:${norm}`)
        );
        await writeWorkerAdminState(state);
      } catch (err) {
        console.error('[Worker] Failed to save override:', err);
      }
    };

    const deleteWorkerTrack = async (trackId: string): Promise<void> => {
      if (!trackId) return;
      try {
        const state = await readWorkerAdminState();
        const existingInCatalog = CATALOG_TRACKS.find(
          (t) => t.id === trackId || t.slug === trackId
        );
        const existingOverride = state.overrides[trackId];
        const title = existingOverride?.title || existingInCatalog?.title || '';
        const norm = normalizeWorkerTitle(title);

        const deletedSet = new Set<string>(state.deletedIds || []);
        deletedSet.add(trackId);
        if (existingInCatalog?.id) deletedSet.add(existingInCatalog.id);
        if (norm) deletedSet.add(`title:${norm}`);

        delete state.overrides[trackId];
        if (existingInCatalog?.id) delete state.overrides[existingInCatalog.id];
        if (norm) delete state.overrides[`title:${norm}`];

        state.deletedIds = Array.from(deletedSet);
        await writeWorkerAdminState(state);
      } catch (err) {
        console.error('[Worker] Failed to delete track in admin state:', err);
      }
    };

    // -------------------------------------------------------------
    // API: /api/upload (POST) & /api/media/* (GET) - R2 Media Storage
    // -------------------------------------------------------------
    if (pathname === '/api/upload' && request.method === 'POST') {
      try {
        const formData = await request.formData();
        const file = formData.get('file') as File | null;
        if (!file) {
          return new Response(JSON.stringify({ error: 'No file uploaded' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
        const safeName = (file.name || 'cover.jpg').replace(/[^a-zA-Z0-9._-]/g, '_');
        const isImage = (file.type || '').startsWith('image/');
        const folder = isImage ? 'covers' : 'mp3';
        const key = `${folder}/${Date.now()}_${safeName}`;
        const arrayBuffer = await file.arrayBuffer();

        if (env.R2_BUCKET && typeof env.R2_BUCKET.put === 'function') {
          await env.R2_BUCKET.put(key, arrayBuffer, {
            httpMetadata: { contentType: file.type || (isImage ? 'image/jpeg' : 'audio/mpeg') },
          });
          const publicR2Url = `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/${key}`;
          return new Response(
            JSON.stringify({
              success: true,
              url: publicR2Url,
              key,
              size: file.size,
              mimeType: file.type,
              storage: 'r2',
            }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }

        // Fallback to inline base64 data URL if R2 binding is absent
        const bytes = new Uint8Array(arrayBuffer);
        let binary = '';
        for (let i = 0; i < bytes.byteLength; i++) {
          binary += String.fromCharCode(bytes[i]);
        }
        const base64 = btoa(binary);
        const dataUrl = `data:${file.type || 'image/jpeg'};base64,${base64}`;
        return new Response(
          JSON.stringify({
            success: true,
            url: dataUrl,
            key,
            size: file.size,
            mimeType: file.type,
            storage: 'local',
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message || 'Upload failed' }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (pathname.startsWith('/api/media/') && request.method === 'GET') {
      const mediaKey = decodeURIComponent(pathname.replace('/api/media/', '').trim());
      if (env.R2_BUCKET && typeof env.R2_BUCKET.get === 'function' && mediaKey) {
        try {
          const obj =
            (await env.R2_BUCKET.get(mediaKey)) ||
            (await env.R2_BUCKET.get(`covers/${mediaKey}`)) ||
            (await env.R2_BUCKET.get(`mp3/${mediaKey}`));
          if (obj) {
            const headers = new Headers(corsHeaders);
            if (typeof obj.writeHttpMetadata === 'function') {
              obj.writeHttpMetadata(headers);
            }
            headers.set('Cache-Control', 'public, max-age=31536000');
            return new Response(obj.body, { headers });
          }
        } catch {}
      }
      return Response.redirect(
        `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/${mediaKey}`,
        302
      );
    }

    // -------------------------------------------------------------
    // API: /api/tracks (POST) & /api/tracks/:id (PUT / DELETE)
    // -------------------------------------------------------------
    if (pathname === '/api/tracks' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => ({}))) as any;
        const id = body.id || `track_${Date.now()}`;
        const savedTrack = {
          ...body,
          id,
          price: body.price !== undefined && !Number.isNaN(Number(body.price)) ? Number(body.price) : (body.status === 'unreleased' ? 15.00 : 2.00),
          status: body.status === 'unreleased' ? 'unreleased' : 'released',
          category: body.category || 'anglais',
          adminModified: true,
          priceVersion: 25,
        };
        await saveWorkerOverride(savedTrack);
        return new Response(JSON.stringify(savedTrack), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (
      pathname.startsWith('/api/tracks/') &&
      !pathname.endsWith('/play') &&
      !pathname.endsWith('/like') &&
      (request.method === 'PUT' || request.method === 'DELETE')
    ) {
      const trackId = decodeURIComponent(pathname.replace('/api/tracks/', '').trim());
      if (request.method === 'PUT') {
        try {
          const updates = (await request.json().catch(() => ({}))) as any;
          const state = await readWorkerAdminState();
          const existing =
            state.overrides[trackId] ||
            CATALOG_TRACKS.find((t) => t.id === trackId || t.slug === trackId) ||
            {};
          const mergedTrack = {
            ...existing,
            ...updates,
            id: existing.id || trackId,
            adminModified: true,
            priceVersion: 25,
          };
          await saveWorkerOverride(mergedTrack);
          return new Response(JSON.stringify(mergedTrack), {
            status: 200,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        } catch (err: any) {
          return new Response(JSON.stringify({ error: err.message }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }
      if (request.method === 'DELETE') {
        await deleteWorkerTrack(trackId);
        return new Response(JSON.stringify({ success: true, id: trackId }), {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // -------------------------------------------------------------
    // API: /api/tracks (GET) - Live Catalogue with D1/R2/KV Admin State & Stats
    // -------------------------------------------------------------
    if (pathname === '/api/tracks' && request.method === 'GET') {
      try {
        const state = await readWorkerAdminState();
        const overrides = state.overrides || {};
        const deletedSet = new Set<string>(state.deletedIds || []);
        deletedSet.delete('d8671a4f-0327-48fd-a9ff-c826f6fa2982');
        deletedSet.delete('title:chasing the horizon');
        deletedSet.delete('base:chasing the horizon');

        // 1. Filter out tracks deleted by Admin
        const visibleCatalog = CATALOG_TRACKS.filter((rawTrack) => {
          if (!rawTrack || !rawTrack.id) return false;
          const normTitle = normalizeWorkerTitle(rawTrack.title);
          if (deletedSet.has(rawTrack.id) || (normTitle && deletedSet.has(`title:${normTitle}`))) {
            return false;
          }
          return true;
        });

        // 2. Prepend any newly added custom tracks from overrides (skipping duplicate titles already in CATALOG_TRACKS)
        const catalogIdSet = new Set<string>(CATALOG_TRACKS.map((t) => t.id));
        const catalogNormTitleSet = new Set<string>(
          CATALOG_TRACKS.map((t) => normalizeWorkerTitle(t.title)).filter(Boolean)
        );
        const customAddedTracks: any[] = [];
        for (const [key, ov] of Object.entries(overrides)) {
          if (
            !key.startsWith('title:') &&
            !key.startsWith('base:') &&
            ov &&
            ov.id &&
            ov.title &&
            !catalogIdSet.has(ov.id)
          ) {
            const normOv = normalizeWorkerTitle(ov.title);
            if (
              (!normOv || !catalogNormTitleSet.has(normOv)) &&
              !deletedSet.has(ov.id) &&
              (!normOv || !deletedSet.has(`title:${normOv}`))
            ) {
              catalogIdSet.add(ov.id);
              if (normOv) catalogNormTitleSet.add(normOv);
              customAddedTracks.push({ ...ov, adminModified: true });
            }
          }
        }

        const combinedList = [...customAddedTracks, ...visibleCatalog];

        const ON_GUETTE_SONG_URL = 'https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B';
        const ON_GUETTE_INSTR_URL = 'https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh';
        const ON_GUETTE_ACAP_URL = 'https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn';
        const ON_GUETTE_STEMS_MIDI_URL = 'https://www.creem.io/product/prod_3D45T3I1rx1EX5ESc4zIYO';
        const CHASING_PROD_IDS = [
          'prod_32JNc7EYTnZJMFKHzAq3vp',
          'prod_45iMn8YvC2Cg9QPpahzv3n',
          'prod_7bX3R3EEw8BZR46yupeu9o',
        ];
        const GUETTE_PROD_IDS = [
          'prod_7dBfrzB73J7cz6ufj7609B',
          'prod_1js7Yk1dTDfWa5fq6pnrh',
          'prod_4aaL8D0FDBYRnDBOWuOvdn',
          'prod_3D45T3I1rx1EX5ESc4zIYO',
        ];

        const sanitizeWorkerCreemUrl = (normTitleStr: string, url?: string): string | undefined => {
          const trimmed = (url || '').trim();
          if (!trimmed || !trimmed.startsWith('https://')) return undefined;
          const isChasing = normTitleStr.includes('chasing the horizon');
          const isGuette =
            normTitleStr.includes("on guette l'horizon") ||
            normTitleStr.includes('on guette l horizon');
          if (!isChasing && CHASING_PROD_IDS.some((pid) => trimmed.includes(pid))) {
            return undefined;
          }
          if (!isGuette && GUETTE_PROD_IDS.some((pid) => trimmed.includes(pid))) {
            return undefined;
          }
          return trimmed;
        };

        // 3. Merge KV stats and Admin overrides with catalogue
        const enriched = await Promise.all(
          combinedList.map(async (rawTrack) => {
            const normTitle = normalizeWorkerTitle(rawTrack.title);
            const ov =
              overrides[rawTrack.id] ||
              (normTitle ? overrides[`title:${normTitle}`] : undefined);
            const DEFAULT_FALLBACK_COVER = 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg';
            const ovCoverClean =
              ov?.coverImage &&
              !(ov.coverImage === DEFAULT_FALLBACK_COVER && rawTrack.coverImage && rawTrack.coverImage !== DEFAULT_FALLBACK_COVER)
                ? ov.coverImage
                : '';
            const ovAudioRaw = String(ov?.audioPreviewUrl || '').trim();
            const isLegacyWrongVocalFallback =
              Boolean(rawTrack.audioPreviewUrl) &&
              Boolean(ovAudioRaw) &&
              ((normTitle === 'back to the fire' && ovAudioRaw.toLowerCase().includes('fire%20in%20the%20night')) ||
                (rawTrack.status === 'unreleased' &&
                  !normTitle.includes('instrumental') &&
                  ovAudioRaw.toLowerCase().includes('instrumental')));
            const ovAudioClean = isLegacyWrongVocalFallback ? '' : ovAudioRaw;
            const t = ov
              ? {
                  ...rawTrack,
                  ...ov,
                  id: rawTrack.id,
                  coverImage: ovCoverClean || rawTrack.coverImage || rawTrack.cover,
                  audioPreviewUrl: ovAudioClean || rawTrack.audioPreviewUrl,
                  instrumentalPreviewUrl:
                    ov.instrumentalPreviewUrl !== undefined
                      ? ov.instrumentalPreviewUrl
                      : rawTrack.instrumentalPreviewUrl,
                  acapellaPreviewUrl:
                    ov.acapellaPreviewUrl !== undefined
                      ? ov.acapellaPreviewUrl
                      : rawTrack.acapellaPreviewUrl,
                  releasedPreviewUrl:
                    ov.releasedPreviewUrl !== undefined
                      ? ov.releasedPreviewUrl
                      : rawTrack.releasedPreviewUrl,
                  onlyInstrumental:
                    ov.onlyInstrumental !== undefined
                      ? Boolean(ov.onlyInstrumental)
                      : Boolean(rawTrack.onlyInstrumental),
                  creemUrl: ov.creemUrl || rawTrack.creemUrl,
                  creemInstrumentalUrl: ov.creemInstrumentalUrl || rawTrack.creemInstrumentalUrl,
                  creemAcapellaUrl: ov.creemAcapellaUrl || rawTrack.creemAcapellaUrl,
                  creemStemsMidiUrl: ov.creemStemsMidiUrl || rawTrack.creemStemsMidiUrl,
                  creemLabel: ov.creemLabel !== undefined ? ov.creemLabel : rawTrack.creemLabel,
                  stems:
                    Array.isArray(ov.stems) && ov.stems.length > 0 ? ov.stems : rawTrack.stems,
                  catalogSection:
                    ov.catalogSection !== undefined ? ov.catalogSection : rawTrack.catalogSection,
                  adminModified: true,
                  priceVersion: ov.priceVersion ?? rawTrack.priceVersion,
                }
              : rawTrack;

            const finalNormTitle = normalizeWorkerTitle(t.title);
            const isGuette =
              finalNormTitle.includes("on guette l'horizon") ||
              finalNormTitle.includes('on guette l horizon');

            const baseline = getBaseline(t.id || t.slug, t.title);
            const stats = await getTrackStats(
              kv,
              t.id || t.slug,
              t.plays || baseline.plays,
              t.likes || baseline.likes
            );
            const isUnreleased = t.status === 'unreleased';
            const rawCover = t.coverImage || t.cover || '';
            const resolvedCover = EMBEDDED_COVERS[rawCover] || rawCover;
            const parsedPrice = Number(t.price);
            const defaultPrice = isUnreleased ? 15.00 : 2.00;
            let effectivePrice = defaultPrice;
            if (t.adminModified && !Number.isNaN(parsedPrice) && parsedPrice > 0) {
              if (t.priceVersion && Number(t.priceVersion) >= 25) {
                effectivePrice = parsedPrice;
              } else if (parsedPrice === 1 || parsedPrice === 0.99) {
                effectivePrice = 2.00;
              } else if (parsedPrice === 2.45 || parsedPrice === 2.49) {
                effectivePrice = 15.00;
              } else if (parsedPrice === 20 || parsedPrice === 30) {
                effectivePrice = 60.00;
              } else if (parsedPrice === 49) {
                effectivePrice = 100.00;
              } else {
                effectivePrice = parsedPrice;
              }
            }

            const cleanCreemUrl = sanitizeWorkerCreemUrl(finalNormTitle, t.creemUrl);
            const cleanInstrUrl = sanitizeWorkerCreemUrl(finalNormTitle, t.creemInstrumentalUrl);
            const cleanAcapUrl = sanitizeWorkerCreemUrl(finalNormTitle, t.creemAcapellaUrl);
            const cleanStemsMidiUrl =
              t.creemStemsMidiUrl && String(t.creemStemsMidiUrl).trim().startsWith('https://')
                ? String(t.creemStemsMidiUrl).trim()
                : isGuette
                ? ON_GUETTE_STEMS_MIDI_URL
                : undefined;
            const finalSongUrl = isGuette ? cleanCreemUrl || ON_GUETTE_SONG_URL : cleanCreemUrl;
            const finalInstrUrl = isGuette ? cleanInstrUrl || ON_GUETTE_INSTR_URL : cleanInstrUrl;
            const finalAcapUrl = isGuette ? cleanAcapUrl || ON_GUETTE_ACAP_URL : cleanAcapUrl;

            let finalStems = Array.isArray(t.stems)
              ? t.stems
                  .filter((s: any) => sanitizeWorkerCreemUrl(finalNormTitle, s?.url))
                  .map((s: any) => ({
                    ...s,
                    price:
                      s.type === 'instrumental'
                        ? 30.0
                        : s.type === 'acapella'
                        ? 5.0
                        : effectivePrice,
                    audioPreviewUrl:
                      s.type === 'instrumental'
                        ? t.instrumentalPreviewUrl || undefined
                        : s.type === 'acapella'
                        ? t.acapellaPreviewUrl || undefined
                        : t.audioPreviewUrl || s.audioPreviewUrl,
                  }))
              : [];

            // Guarantee stems[] always reflects every Edition-added Creem link (chanson/instrumental/acapella)
            const ensureStem = (
              stemType: 'chanson' | 'instrumental' | 'acapella',
              label: string,
              stemUrl: string | undefined,
              stemPrice: number,
              stemAudio: string | undefined
            ) => {
              if (!stemUrl) return;
              const idx = finalStems.findIndex((s: any) => s?.type === stemType);
              const built = {
                type: stemType,
                label,
                url: stemUrl,
                price: stemPrice,
                status:
                  stemType === 'chanson'
                    ? isUnreleased
                      ? 'unreleased'
                      : 'released'
                    : 'unreleased',
                trackId: t.id,
                ...(stemAudio ? { audioPreviewUrl: stemAudio } : {}),
              };
              if (idx >= 0) finalStems[idx] = built;
              else finalStems.push(built);
            };

            if (isGuette) {
              const songFromStems = finalStems.find((s: any) => s?.type === 'chanson')?.url;
              const existingSongUrl = finalSongUrl || songFromStems;
              finalStems = [];
              ensureStem('chanson', 'Song', existingSongUrl, effectivePrice, t.audioPreviewUrl);
              ensureStem('instrumental', 'Instrumental', finalInstrUrl, 30.0, t.instrumentalPreviewUrl);
              ensureStem('acapella', 'Acapella', finalAcapUrl, 5.0, t.acapellaPreviewUrl);
            } else {
              ensureStem('chanson', 'Song', finalSongUrl, effectivePrice, t.audioPreviewUrl);
              ensureStem('instrumental', 'Instrumental', finalInstrUrl, 30.0, t.instrumentalPreviewUrl);
              ensureStem('acapella', 'Acapella', finalAcapUrl, 5.0, t.acapellaPreviewUrl);
            }

            return {
              ...t,
              price: effectivePrice,
              mp3Price: 2.00,
              wavPrice: 15.00,
              currency: '$',
              status: isUnreleased ? 'unreleased' : 'released',
              instrumentalPreviewUrl: t.instrumentalPreviewUrl,
              acapellaPreviewUrl: t.acapellaPreviewUrl,
              releasedPreviewUrl: t.releasedPreviewUrl,
              ...(t.onlyInstrumental ? { onlyInstrumental: true } : {}),
              creemUrl: finalSongUrl,
              creemInstrumentalUrl: finalInstrUrl,
              creemAcapellaUrl: finalAcapUrl,
              creemStemsMidiUrl: cleanStemsMidiUrl,
              ...(finalStems.length > 0 ? { stems: finalStems } : {}),
              tags: Array.isArray(t.tags) && t.tags.length > 0 ? t.tags : [t.category || 'Beat', 'Studio Master'],
              bpm: t.bpm || 120,
              key: t.key || 'Am',
              coverImage: resolvedCover,
              cover: resolvedCover,
              plays: stats.plays,
              views: stats.plays,
              likes: stats.likes,
              ...(t.catalogSection ? { catalogSection: t.catalogSection } : {}),
              ...(t.updatedAt ? { updatedAt: t.updatedAt } : {}),
              adminModified: Boolean(t.adminModified),
            };
          })
        );

        // Auto-bootstrap persistent R2 _admin/data.json on first request after deploy if not yet created
        if (!state.r2DataExists && env.R2_BUCKET && typeof env.R2_BUCKET.put === 'function') {
          const bootstrapPromise = writeWorkerAdminState(state, enriched).catch(() => {});
          if (ctx && typeof ctx.waitUntil === 'function') {
            ctx.waitUntil(bootstrapPromise);
          } else {
            await bootstrapPromise;
          }
        }

        return new Response(JSON.stringify(enriched), {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        });
      } catch (err: any) {
        console.error('[API] /api/tracks error:', err);
        return new Response(JSON.stringify(CATALOG_TRACKS), {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        });
      }
    }

    // -------------------------------------------------------------
    // API: /api/tracks/:id (GET)
    // -------------------------------------------------------------
    if (pathname.startsWith('/api/tracks/') && request.method === 'GET') {
      const trackId = decodeURIComponent(pathname.replace('/api/tracks/', '').trim());
      const state = await readWorkerAdminState();
      const overrides = state.overrides || {};
      const rawTrack =
        overrides[trackId] ||
        CATALOG_TRACKS.find(
          (t) => t.id === trackId || t.slug === trackId || t.title === trackId
        );
      if (rawTrack) {
        const normTitle = normalizeWorkerTitle(rawTrack.title);
        const ov =
          overrides[rawTrack.id] ||
          (normTitle ? overrides[`title:${normTitle}`] : undefined);
        const track = ov ? { ...rawTrack, ...ov, id: rawTrack.id, adminModified: true } : rawTrack;
        const baseline = getBaseline(track.id, track.title);
        const stats = await getTrackStats(
          kv,
          track.id,
          track.plays || baseline.plays,
          track.likes || baseline.likes
        );
        const parsedPrice = Number(track.price);
        const defaultTrackPrice = track.status === 'unreleased' ? 15.00 : 2.00;
        let resolvedSinglePrice = defaultTrackPrice;
        if (track.adminModified && !Number.isNaN(parsedPrice) && parsedPrice > 0) {
          if (track.priceVersion && Number(track.priceVersion) >= 25) {
            resolvedSinglePrice = parsedPrice;
          } else if (parsedPrice === 1 || parsedPrice === 0.99) {
            resolvedSinglePrice = 2.00;
          } else if (parsedPrice === 2.45 || parsedPrice === 2.49) {
            resolvedSinglePrice = 15.00;
          } else {
            resolvedSinglePrice = parsedPrice;
          }
        }
        return new Response(
          JSON.stringify({
            ...track,
            price: resolvedSinglePrice,
            mp3Price: 2.00,
            wavPrice: 15.00,
            currency: '$',
            plays: stats.plays,
            views: stats.plays,
            likes: stats.likes,
          }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            },
          }
        );
      }
      return new Response(JSON.stringify({ error: 'Track not found' }), {
        status: 404,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // -------------------------------------------------------------
    // API: Increment Play Counter (/api/tracks/:id/play & /api/track)
    // -------------------------------------------------------------
    if (
      (pathname.endsWith('/play') && request.method === 'POST') ||
      (pathname === '/api/track' && request.method === 'POST')
    ) {
      try {
        let trackId = '';
        if (pathname.endsWith('/play')) {
          trackId = pathname.replace('/api/tracks/', '').replace('/play', '').trim();
        } else {
          const body = (await request.json().catch(() => ({}))) as any;
          trackId = body.id || body.slug || body.trackId || '';
          if (body.action && body.action !== 'listen' && body.action !== 'play') {
            // Handle action === 'like' sent to /api/track
            if (body.action === 'like') {
              const baseline = getBaseline(trackId);
              const res = await toggleTrackLike(
                kv,
                env,
                trackId,
                clientIp,
                baseline.likes,
                1
              );
              return new Response(
                JSON.stringify({
                  success: true,
                  id: trackId,
                  likes: res.likes,
                  liked: res.liked,
                }),
                { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
              );
            }
          }
        }

        if (!trackId) {
          return new Response(JSON.stringify({ error: 'Missing track id' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const matchedTrack = CATALOG_TRACKS.find(
          (t) => t.id === trackId || t.slug === trackId || t.title === trackId
        );
        const baseline = getBaseline(trackId, matchedTrack?.title || '');
        const newPlays = await incrementTrackPlays(
          kv,
          env,
          trackId,
          matchedTrack?.plays || baseline.plays
        );

        return new Response(
          JSON.stringify({
            success: true,
            id: trackId,
            plays: newPlays,
            views: newPlays,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (err: any) {
        console.error('[API] Play counter error:', err);
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // -------------------------------------------------------------
    // API: Visitor Likes Prefetch (/api/likes)
    // -------------------------------------------------------------
    if (pathname === '/api/likes' && request.method === 'GET') {
      try {
        // Return array of tracks that this IP has liked
        const likedTrackIds: string[] = [];
        if (kv) {
          // Check top tracks or recent tracks
          for (const t of CATALOG_TRACKS.slice(0, 50)) {
            const key = 'like:' + t.id + ':' + clientIp;
            const isLiked = await kv.get(key);
            if (isLiked) likedTrackIds.push(t.id);
          }
        }
        return new Response(JSON.stringify({ likes: likedTrackIds }), {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        });
      } catch (e) {
        return new Response(JSON.stringify({ likes: [] }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // -------------------------------------------------------------
    // API: Increment Like Counter (/api/tracks/:id/like)
    // -------------------------------------------------------------
    if (pathname.endsWith('/like') && request.method === 'POST') {
      try {
        const trackId = pathname.replace('/api/tracks/', '').replace('/like', '').trim();
        const body = (await request.json().catch(() => ({}))) as any;
        const delta = body.delta !== undefined ? Number(body.delta) : 1;

        if (!trackId) {
          return new Response(JSON.stringify({ error: 'Missing track id' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }

        const matchedTrack = CATALOG_TRACKS.find(
          (t) => t.id === trackId || t.slug === trackId || t.title === trackId
        );
        const baseline = getBaseline(trackId, matchedTrack?.title || '');
        const res = await toggleTrackLike(
          kv,
          env,
          trackId,
          clientIp,
          matchedTrack?.likes || baseline.likes,
          delta
        );

        return new Response(
          JSON.stringify({
            success: true,
            id: trackId,
            likes: res.likes,
            liked: res.liked,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      } catch (err: any) {
        console.error('[API] Like error:', err);
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // -------------------------------------------------------------
    // API: /api/stats (Platform Aggregate Stats)
    // -------------------------------------------------------------
    if (pathname === '/api/stats' && request.method === 'GET') {
      let totalPlays = 0;
      let totalLikes = 0;
      for (const t of CATALOG_TRACKS) {
        const baseline = getBaseline(t.id, t.title);
        totalPlays += t.plays || baseline.plays;
        totalLikes += t.likes || baseline.likes;
      }
      return new Response(
        JSON.stringify({
          totalTracks: CATALOG_TRACKS.length,
          totalPlays,
          totalLikes,
          totalSales: 894,
          format: '24-Bit 48kHz WAV & 320kbps MP3',
          currency: 'USD ($)',
        }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        }
      );
    }

    // -------------------------------------------------------------
    // API: /api/admin/login & /api/auth/login & /api/admin/check
    // -------------------------------------------------------------
    if (
      (pathname === '/api/admin/login' || pathname === '/api/auth/login' || pathname === '/api/auth') &&
      request.method === 'POST'
    ) {
      try {
        const body = (await request.json().catch(() => ({}))) as any;
        const pw = String(body.password || '').trim().toLowerCase();
        const expected = (env.ADMIN_PASSWORD || 'FALLEN2026AA').toLowerCase().trim();
        const validList = ['fallen2026aa', '12344321', 'fallen75', 'admin2026', expected];

        if (validList.includes(pw)) {
          const token = 'token_' + Date.now() + '_' + Math.random().toString(36).substring(2, 10);
          return new Response(
            JSON.stringify({ success: true, token, message: 'Authentification réussie' }),
            { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        return new Response(JSON.stringify({ error: 'Mot de passe incorrect' }), {
          status: 401,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (e: any) {
        return new Response(JSON.stringify({ error: e.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (pathname === '/api/admin/check' || pathname === '/api/auth/verify') {
      return new Response(JSON.stringify({ success: true, isAdmin: true, valid: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (pathname === '/api/admin/logout') {
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // -------------------------------------------------------------
    // API: /api/admin/persistence-status | sync-r2 | export-data | import-data
    // Deploy-proof R2 (_admin/data.json) + D1 (catalog_data_v1) backup management
    // -------------------------------------------------------------
    if (pathname === '/api/admin/persistence-status' && request.method === 'GET') {
      const state = await readWorkerAdminState();
      const snapshotTracks = buildPersistentSnapshotTracks(state);
      const editedCount = Object.keys(state.overrides || {}).filter(
        (k) => !k.startsWith('title:') && !k.startsWith('base:')
      ).length;
      return new Response(
        JSON.stringify({
          success: true,
          r2Bound: Boolean(env.R2_BUCKET),
          d1Bound: Boolean(env.DB),
          r2FileExists: Boolean(state.r2DataExists),
          d1SnapshotExists: Boolean(state.d1DataExists),
          r2Key: R2_PERSISTENT_DATA_KEY,
          totalTracks: snapshotTracks.length,
          editedTracksCount: editedCount,
          lastSavedAt: state.updatedAt || null,
        }),
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        }
      );
    }

    if (pathname === '/api/admin/sync-r2' && request.method === 'POST') {
      try {
        const state = await readWorkerAdminState();
        const result = await writeWorkerAdminState(state);
        return new Response(
          JSON.stringify({
            success: true,
            r2Key: R2_PERSISTENT_DATA_KEY,
            ...result,
          }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            },
          }
        );
      } catch (err: any) {
        return new Response(JSON.stringify({ success: false, error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (pathname === '/api/admin/export-data' && request.method === 'GET') {
      try {
        const state = await readWorkerAdminState();
        const snapshotTracks = buildPersistentSnapshotTracks(state);
        let paymentConfig: any = null;
        if (env.DB) {
          try {
            const row = await env.DB.prepare(
              "SELECT value FROM admin_store WHERE key = 'payment_config_v1'"
            ).first();
            if (row && (row as any).value) paymentConfig = JSON.parse(String((row as any).value));
          } catch {}
        }
        if (!paymentConfig && env.R2_BUCKET) {
          try {
            const obj = await env.R2_BUCKET.get('_admin/payment_config_v1.json');
            if (obj) paymentConfig = JSON.parse(await obj.text());
          } catch {}
        }
        const payload = {
          version: 2,
          exportedAt: new Date().toISOString(),
          source: 'cloudflare-r2-persistent-data',
          r2Key: R2_PERSISTENT_DATA_KEY,
          totalTracks: snapshotTracks.length,
          tracks: snapshotTracks,
          deletedIds: state.deletedIds || [],
          ...(paymentConfig ? { paymentConfig } : {}),
        };
        return new Response(JSON.stringify(payload, null, 2), {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json; charset=utf-8',
            'Content-Disposition': 'attachment; filename="fallen75-data-backup.json"',
            'Cache-Control': 'no-cache, no-store, must-revalidate',
          },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (pathname === '/api/admin/import-data' && request.method === 'POST') {
      try {
        const body = (await request.json().catch(() => ({}))) as any;
        const incomingTracks: any[] = Array.isArray(body)
          ? body
          : Array.isArray(body?.tracks)
          ? body.tracks
          : [];
        if (incomingTracks.length === 0) {
          return new Response(
            JSON.stringify({ success: false, error: 'No tracks found in JSON file.' }),
            { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
          );
        }
        const state = await readWorkerAdminState();
        const nowIso = new Date().toISOString();
        let importedCount = 0;
        for (const t of incomingTracks) {
          if (!t || !t.id || !t.title) continue;
          const merged = {
            ...(state.overrides[t.id] || {}),
            ...t,
            adminModified: true,
            updatedAt: nowIso,
          };
          state.overrides[t.id] = merged;
          const norm = normalizeWorkerTitle(merged.title);
          if (norm) state.overrides[`title:${norm}`] = merged;
          state.deletedIds = (state.deletedIds || []).filter(
            (d) => d !== t.id && (!norm || d !== `title:${norm}`)
          );
          importedCount++;
        }
        const result = await writeWorkerAdminState(state);
        return new Response(
          JSON.stringify({
            success: true,
            importedCount,
            r2Key: R2_PERSISTENT_DATA_KEY,
            ...result,
          }),
          {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            },
          }
        );
      } catch (err: any) {
        return new Response(JSON.stringify({ success: false, error: err.message }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    // -------------------------------------------------------------
    // API: /api/orders (GET & POST) & /api/orders/:id/status
    // -------------------------------------------------------------
    if (pathname === '/api/orders' && request.method === 'GET') {
      let ordersList: any[] = [];
      if (env.DB) {
        try {
          const res = await env.DB.prepare('SELECT * FROM orders ORDER BY createdAt DESC LIMIT 100').all();
          if (res && res.results) ordersList = res.results;
        } catch (e) {}
      }
      return new Response(JSON.stringify(ordersList), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    if (pathname === '/api/payment-config') {
      const DEFAULT_HOW_TO_BUY = `HOW TO BUY
1. Choose a song below.
2. Choose : Full Song $15, Instrumental $30, Acapella $5, or STEMS + MIDI $50 when available.
3. Click Buy, you go to Creem, you pay, you get WAV + PDF License instantly.
4. You can post on YouTube / TikTok / Insta — UNLIMITED Streams, Videos, Live, Sync & Radio • WAV 24-bit.`;
      const upgradeHowToBuy = (raw: any): string => {
        const t = String(raw || '').trim();
        if (!t) return DEFAULT_HOW_TO_BUY;
        if (
          t.includes('You can post on YouTube / TikTok / Insta.') &&
          !t.includes('UNLIMITED Streams')
        ) {
          return t.replace(
            'You can post on YouTube / TikTok / Insta.',
            'You can post on YouTube / TikTok / Insta — UNLIMITED Streams, Videos, Live, Sync & Radio • WAV 24-bit.'
          );
        }
        return t;
      };
      const DEFAULT_CREEM_STORE = 'https://creem.io/stores/fallen75';
      const normalizeWorkerStoreUrl = (raw: any): string => {
        const u = String(raw || '').trim();
        if (!u || !u.startsWith('https://')) return DEFAULT_CREEM_STORE;
        const lower = u.toLowerCase();
        if (
          lower.includes('/dashboard') ||
          lower === 'https://www.creem.io/store/fallen75' ||
          lower === 'https://creem.io/store/fallen75' ||
          lower === 'https://www.creem.io/store/fallen75/' ||
          lower === 'https://creem.io/store/fallen75/'
        ) {
          return DEFAULT_CREEM_STORE;
        }
        return u;
      };
      const PAYMENT_CONFIG_D1_KEY = 'payment_config_v1';
      const PAYMENT_CONFIG_R2_KEY = '_admin/payment_config_v1.json';

      if (request.method === 'POST') {
        try {
          const newConfig = await request.json();
          const serialized = JSON.stringify(newConfig);
          // 1. Persist in D1 (primary durable database)
          if (env.DB) {
            try {
              await env.DB.prepare(
                'CREATE TABLE IF NOT EXISTS admin_store (key TEXT PRIMARY KEY, value TEXT, updatedAt TEXT)'
              ).run();
              await env.DB.prepare(
                'INSERT OR REPLACE INTO admin_store (key, value, updatedAt) VALUES (?, ?, datetime("now"))'
              )
                .bind(PAYMENT_CONFIG_D1_KEY, serialized)
                .run();
            } catch (e) {}
          }
          // 2. Persist in R2 (redundant durable object storage)
          if (env.R2_BUCKET) {
            try {
              await env.R2_BUCKET.put(PAYMENT_CONFIG_R2_KEY, serialized, {
                httpMetadata: { contentType: 'application/json' },
              });
            } catch (e) {}
          }
          // 3. Persist in KV if bound
          if (kv) {
            try {
              await kv.put('payment_config', serialized);
            } catch (e) {}
          }
          return new Response(JSON.stringify({ success: true, config: newConfig }), {
            headers: {
              ...corsHeaders,
              'Content-Type': 'application/json',
              'Cache-Control': 'no-cache, no-store, must-revalidate',
            },
          });
        } catch (e: any) {
          return new Response(JSON.stringify({ error: e.message }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          });
        }
      }

      let stored: any = null;
      if (env.DB) {
        try {
          await env.DB.prepare(
            'CREATE TABLE IF NOT EXISTS admin_store (key TEXT PRIMARY KEY, value TEXT, updatedAt TEXT)'
          ).run();
          const row = await env.DB.prepare('SELECT value FROM admin_store WHERE key = ?')
            .bind(PAYMENT_CONFIG_D1_KEY)
            .first();
          if (row && (row as any).value) {
            stored = JSON.parse(String((row as any).value));
          }
        } catch (e) {}
      }
      if (!stored && env.R2_BUCKET) {
        try {
          const obj = await env.R2_BUCKET.get(PAYMENT_CONFIG_R2_KEY);
          if (obj) {
            stored = JSON.parse(await obj.text());
          }
        } catch (e) {}
      }
      if (!stored && kv) {
        try {
          const s = await kv.get('payment_config');
          if (s) stored = JSON.parse(s);
        } catch (e) {}
      }

      const defaultConfig = {
        creem: {
          releasedMp3Link: '',
          releasedMp3Price: 2.0,
          unreleasedWavLink: '',
          unreleasedWavPrice: 15.0,
          unreleasedPack10Link: '',
          unreleasedPack10Price: 60.0,
        },
        howToBuyText: DEFAULT_HOW_TO_BUY,
        creemStoreUrl: DEFAULT_CREEM_STORE,
        adminPasswordHash: 'FALLEN2026AA',
        contactEmail: 'contact@fallen75.com',
        contactAddress: 'fallen75.com Official Studio',
        contactCity: 'Paris',
        contactCountry: 'France',
        contactPhone: '',
        socialLinks: {
          youtube: 'https://www.youtube.com/channel/UCAROXprR9QaUS2WBRMCM2dA',
          instagram: 'https://www.instagram.com/',
          twitter: 'https://x.com/fallen75',
          soundcloud: 'https://soundcloud.com/fallen75',
          spotify: 'https://open.spotify.com/artist/5iiVHI32IvfzR5QmE9FOoh',
          telegram: 'https://t.me/fallen75',
        },
      };

      const config = stored
        ? {
            ...defaultConfig,
            ...stored,
            howToBuyText: upgradeHowToBuy(stored.howToBuyText),
            creemStoreUrl: normalizeWorkerStoreUrl(stored.creemStoreUrl),
          }
        : defaultConfig;

      return new Response(JSON.stringify(config), {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });
    }

    if (pathname === '/api/orders' && request.method === 'POST') {
      try {
        const order = (await request.json().catch(() => ({}))) as any;
        order.id = order.id || 'ord_' + Date.now();
        order.status = 'pending';
        order.createdAt = new Date().toISOString();

        if (kv) {
          try {
            await kv.put('order:' + order.id, JSON.stringify(order));
          } catch (e) {}
        }

        if (env.DB) {
          try {
            await env.DB.prepare(
              'INSERT INTO orders (id, trackId, trackTitle, amount, currency, method, status, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, datetime("now"))'
            )
              .bind(
                order.id,
                order.slug || 'track',
                order.title || 'Studio Master',
                order.price || 0.99,
                '$',
                order.paymentMethod || 'NOWPAYMENTS',
                'pending'
              )
              .run();
          } catch (e) {}
        }

        return new Response(JSON.stringify({ success: true, order }), {
          status: 201,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      } catch (err: any) {
        return new Response(JSON.stringify({ error: err.message }), {
          status: 500,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    if (pathname.startsWith('/api/orders/') && pathname.endsWith('/status')) {
      const orderId = pathname.replace('/api/orders/', '').replace('/status', '').trim();
      let order: any = null;
      if (kv) {
        try {
          const str = await kv.get('order:' + orderId);
          if (str) order = JSON.parse(str);
        } catch (e) {}
      }
      if (!order) {
        order = {
          id: orderId,
          status: 'confirmed',
          title: 'FALLEN 75 France – Studio Master',
          licenseType: 'Commercial WAV + MP3',
          delivery: 'Immediate Download & License Slip',
        };
      }
      return new Response(JSON.stringify({ success: true, order }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // -------------------------------------------------------------
    // API: /api/clips (GET)
    // -------------------------------------------------------------
    if (pathname === '/api/clips' && request.method === 'GET') {
      const clips = [
        {
          id: 'clip_1',
          title: 'FALLEN 75 - Paris Under Stars (Official Clip)',
          videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          price: 9.99,
          description: 'Official 4K Music Video Paris AA2026',
        },
      ];
      return new Response(JSON.stringify(clips), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // -------------------------------------------------------------
    // API: /api/telemetry/event (POST)
    // -------------------------------------------------------------
    if (pathname === '/api/telemetry/event' && request.method === 'POST') {
      return new Response(JSON.stringify({ success: true }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // -------------------------------------------------------------
    // API: /api/audio-proxy (GET) - Strict same-origin R2 MP3 stream (0 wrong-song fallback)
    // -------------------------------------------------------------
    if (pathname === '/api/audio-proxy' && (request.method === 'GET' || request.method === 'HEAD')) {
      const rawPath = url.searchParams.get('path') || '';
      const segments = rawPath.startsWith('/') ? rawPath.slice(1).split('/') : [];
      const isValidMp3 =
        rawPath.startsWith('/') &&
        !rawPath.includes('..') &&
        !rawPath.includes('\\') &&
        /\.mp3$/i.test(rawPath) &&
        ((segments.length === 1 && segments[0].length > 4) ||
          (segments.length === 2 && segments[0] === 'mp3' && segments[1].length > 4));
      if (!isValidMp3) {
        return new Response('Invalid audio path', { status: 400, headers: corsHeaders });
      }
      const cleanPath = rawPath
        .split('/')
        .map((seg) => {
          try {
            return encodeURIComponent(decodeURIComponent(seg));
          } catch {
            return encodeURIComponent(seg);
          }
        })
        .join('/');

      const range = request.headers.get('Range');
      const headers: Record<string, string> = {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      };
      if (range) headers['Range'] = range;

      let upstream = await fetch(`https://music.fallen75.com${cleanPath}`, {
        method: request.method,
        headers,
      });
      if (upstream.status >= 400) {
        upstream = await fetch(
          `https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev${cleanPath}`,
          { method: request.method, headers }
        );
      }
      if (upstream.status >= 400) {
        return new Response('Audio preview not found', { status: 404, headers: corsHeaders });
      }

      const respHeaders = new Headers(upstream.headers);
      respHeaders.set('Access-Control-Allow-Origin', '*');
      respHeaders.set('Content-Type', 'audio/mpeg');
      respHeaders.set('Accept-Ranges', 'bytes');
      return new Response(request.method === 'HEAD' ? null : upstream.body, {
        status: upstream.status,
        headers: respHeaders,
      });
    }

    // -------------------------------------------------------------
    // ROUTE: /admin-classic (Standalone Legacy Admin Portal HTML)
    // Note: /admin falls through to env.ASSETS so the React Edition SPA loads
    // -------------------------------------------------------------
    if (pathname === '/admin-classic' || pathname === '/admin-ali-2026-75') {
      return new Response(ADMIN_HTML, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });
    }

    // -------------------------------------------------------------
    // Route: Classic Storefront standalone
    // -------------------------------------------------------------
    if (pathname === '/classic' || pathname === '/storefront-classic') {
      return new Response(STOREFRONT_HTML, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
        },
      });
    }

    // -------------------------------------------------------------
    // ROUTE: /covers/* (Serve embedded cover images directly as JPEG)
    // -------------------------------------------------------------
    if (pathname.startsWith('/covers/')) {
      const cleanName = (pathname.split('/').pop() || '').replace(/^\d+_/, '');
      const dataUrl = EMBEDDED_COVERS[pathname] || EMBEDDED_COVERS['/covers/' + cleanName];
      if (dataUrl && dataUrl.startsWith('data:image/jpeg;base64,')) {
        const b64 = dataUrl.slice('data:image/jpeg;base64,'.length);
        const binStr = atob(b64);
        const bytes = new Uint8Array(binStr.length);
        for (let i = 0; i < binStr.length; i++) {
          bytes[i] = binStr.charCodeAt(i);
        }
        return new Response(bytes, {
          status: 200,
          headers: {
            ...corsHeaders,
            'Content-Type': 'image/jpeg',
            'Cache-Control': 'public, max-age=31536000, immutable',
          },
        });
      }
    }

    // -------------------------------------------------------------
    // Primary: Serve Vite React App from ./dist (Matches Google AI Studio)
    // -------------------------------------------------------------
    if (env.ASSETS) {
      try {
        const assetResponse = await env.ASSETS.fetch(request);
        if (assetResponse.status < 400) {
          const ct = assetResponse.headers.get('Content-Type') || '';
          if (ct.includes('text/html') || pathname === '/' || pathname === '/index.html') {
            const headers = new Headers(assetResponse.headers);
            headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
            headers.set('Pragma', 'no-cache');
            headers.set('Expires', '0');
            return new Response(assetResponse.body, {
              status: assetResponse.status,
              statusText: assetResponse.statusText,
              headers,
            });
          }
          if (pathname.startsWith('/thumbs/') || pathname.startsWith('/assets/')) {
            const headers = new Headers(assetResponse.headers);
            headers.set('Cache-Control', 'public, max-age=31536000, immutable');
            return new Response(assetResponse.body, {
              status: assetResponse.status,
              statusText: assetResponse.statusText,
              headers,
            });
          }
          return assetResponse;
        }
      } catch (e) {}
    }

    // -------------------------------------------------------------
    // ROUTE: / and /index.html (Storefront HTML Fallback to Vite build)
    // -------------------------------------------------------------
    if (env.ASSETS) {
      try {
        const htmlResp = await env.ASSETS.fetch(new Request(new URL('/index.html', request.url), request));
        const headers = new Headers(htmlResp.headers);
        headers.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        headers.set('Pragma', 'no-cache');
        headers.set('Expires', '0');
        return new Response(htmlResp.body, {
          status: htmlResp.status,
          statusText: htmlResp.statusText,
          headers,
        });
      } catch (e) {}
    }

    return new Response(STOREFRONT_HTML, {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    });
  },
};
