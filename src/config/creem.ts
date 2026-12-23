export interface TrackCreemLink {
  url: string;
  label: string;
}

/**
 * Individual per-track Creem checkout links (all matched tracks from liens__creem, suite_lien_de_pay_creem & recent instructions).
 */
export const TRACK_CREEM_LINKS: Record<string, TrackCreemLink> = {
  // 1. Run until the morning - Beat - WAV License
  '22a9382f-0dc2-4452-ba2a-bd46361fec4d': {
    url: 'https://www.creem.io/payment/prod_7MHJCoUHzWz2dFogrrYsY1',
    label: 'WAV License',
  },
  // 2. Rich Girl (Duet) - Beat - MP3 License RELEASED
  '6e2f649b-7195-4f3b-afdf-48c772731e1a': {
    url: 'https://www.creem.io/payment/prod_6dUbQMHt3LYZ5lB2BHSJay',
    label: 'MP3 License',
  },
  // 3. Reine de mon coeur - Beat - WAV License
  '30262458-0a81-4e83-aa01-905d9a94ec73': {
    url: 'https://www.creem.io/payment/prod_2kyvHSb0yhlMyxQiX1iZWF',
    label: 'WAV License',
  },
  // 4. One more song - Acapella - WAV License
  'track_37fb58ef': {
    url: 'https://www.creem.io/payment/prod_44DxyiLsv1xpyVoM1Ux0Tn',
    label: 'Acapella • WAV License',
  },
  // 5. One more song - Instrumental - WAV License
  'track_c77d2e71': {
    url: 'https://www.creem.io/payment/prod_4Vu0ljV8Rm4LHmsmjDHz3h',
    label: 'Instrumental • WAV License',
  },
  // 6. One more song - Beat - WAV License
  'track_e47a311c': {
    url: 'https://www.creem.io/payment/prod_35Q7aIjGGww5fGLNnPIpRT',
    label: 'WAV License',
  },
  // 7. On s'est aimè à Paris - Beat - MP3 License
  '8f561856-be66-47de-8ec7-d45936a99a28': {
    url: 'https://www.creem.io/payment/prod_2ImThS2V8ymikfKpEZbaPg',
    label: 'MP3 License',
  },
  // 9. Nothing can stop us - Beat - WAV License
  '9bed8490-019c-4667-bf32-be347f37b050': {
    url: 'https://www.creem.io/payment/prod_1u5MlcJM2GguBEj7QgOvnY',
    label: 'WAV License',
  },
  // 10. Nos lèvres à Minuit - Beat - MP3 License (Released)
  '028221cf-370d-4d06-8932-071705145ddd': {
    url: 'https://www.creem.io/payment/prod_3jykUsSXpvVZPIDl5eglLQ',
    label: 'MP3 License',
  },
  // 11. No way back - Beat - WAV License
  'f983c458-b111-4143-bc59-dfbe45afb086': {
    url: 'https://www.creem.io/payment/prod_3oiZZ1xdriSCm6GSJZ2XHl',
    label: 'WAV License',
  },
  // 12. No sleep tonight - Beat - WAV License
  'track_no_sleep_tonight': {
    url: 'https://www.creem.io/payment/prod_3LzXbD08HUgyiJEIXR5QLT',
    label: 'WAV License',
  },
  // 13. NO SLEEP TONIGHT (Instrumental) - WAV License
  '62977ac3-6f22-49de-8895-3536e25eb13c': {
    url: 'https://www.creem.io/payment/prod_4wHv2qEWMJMShwy755PBbs',
    label: 'Instrumental • WAV License',
  },
  // 14. NO MORE MAY BE - UNRELEASED WAV License
  '1eb4a5ec-97a6-404d-9c99-30a70400a137': {
    url: 'https://www.creem.io/payment/prod_4yWnSYC4WoyB7CzIeGmGAP',
    label: 'WAV License',
  },
  // 15. Neon Hearts - Beat - WAV License UNRELEASED
  '63ecc66f-a2f2-490e-921a-5bd4349694e1': {
    url: 'https://www.creem.io/payment/prod_3nnLEavVmKJiURRBW9XmJx',
    label: 'WAV License',
  },
  // 16. Monday Feels Like Friday - Acapella WAV License
  'track_edaaf0ee': {
    url: 'https://www.creem.io/payment/prod_DfAL2jOWPcC0D25iH2sAD',
    label: 'Acapella • WAV License',
  },
  // 17. Monday Feels Like Friday - Instrumental WAV License
  'track_467fab17': {
    url: 'https://www.creem.io/payment/prod_Nfu7VZS4jSld0m16oQsmp',
    label: 'Instrumental • WAV License',
  },
  // 18. Mon amour à Paris - Released Beat - MP3 License
  'track_mon_amour_a_paris': {
    url: 'https://www.creem.io/payment/prod_2aIo4NpdGx6Wd8J2mPcrJ4',
    label: 'MP3 License',
  },
  // 19. Monday Feels Like Friday - Unreleased
  'track_af7ed093': {
    url: 'https://www.creem.io/payment/prod_3hRsNPo6WM5Mv8eTgsKm9h',
    label: 'WAV License',
  },
  // 20. Midnight Radio - Unreleased Beat
  '31e7e8a0-598b-46a0-b457-56022b4348f7': {
    url: 'https://www.creem.io/payment/prod_2rpHmNMO4Gxc9VmtYiu7CQ',
    label: 'WAV License',
  },
  // 21. Make Our Own Sunshine - Acapella
  'track_eb2aa38c': {
    url: 'https://www.creem.io/payment/prod_1hwKIKh9VTWzAbyhEOGCG1',
    label: 'Acapella • WAV License',
  },
  // 22. Make Our Own Sunshine - Instrumental
  'track_1fbbefc5': {
    url: 'https://www.creem.io/payment/prod_mEGEmZGxenEH32DoU3T6C',
    label: 'Instrumental • WAV License',
  },
  // 23. Make Our Own Sunshine - Unreleased
  'track_698ffeeb': {
    url: 'https://www.creem.io/payment/prod_4j6DpSyPzzlOzRQSXbmXDG',
    label: 'WAV License',
  },
  // 24. Love Looks Good On Us - Acapella - Unreleased
  'track_48f9d385': {
    url: 'https://www.creem.io/payment/prod_5RlaqkD68WiSbH9D8pbY9J',
    label: 'Acapella • WAV License',
  },
  // 25. Love Looks Good On Us - Instrumental
  'track_891d3f44': {
    url: 'https://www.creem.io/payment/prod_X65MGwY4CpFhoLflsgxQN',
    label: 'Instrumental • WAV License',
  },
  // 26. Love Looks Good On Us - Unreleased
  'track_238c52ef': {
    url: 'https://www.creem.io/payment/prod_2QDmBwChn0vXnYz2ztkxHr',
    label: 'WAV License',
  },
  // 27. Love Found Us Dancing - Acapella - Unreleased
  'track_7406ddfe': {
    url: 'https://www.creem.io/payment/prod_5Xd9XnW0eic8ITLkNu0Gj9',
    label: 'Acapella • WAV License',
  },
  // 28. Love Found Us Dancing - Instrumental
  'track_69646ce5': {
    url: 'https://www.creem.io/payment/prod_5j3zd52GR4t99r7YGOOaGZ',
    label: 'Instrumental • WAV License',
  },
  // 29. Love Found Us Dancing - Unreleased
  'track_c55c9b3b': {
    url: 'https://www.creem.io/payment/prod_6xA2WsTIhhzGeV4FAdXrAL',
    label: 'WAV License',
  },
  // 30. Lost In The Lights - Instrumental
  '1619e82e-7921-4cfe-a1a7-92e05d61b496': {
    url: 'https://www.creem.io/payment/prod_269zohYamYmaYu8DMVbW85',
    label: 'Instrumental • WAV License',
  },
  // 31. Lost In The Lights - Unreleased Beat
  'track_lost_in_the_lights': {
    url: 'https://www.creem.io/payment/prod_4Qa6g1VKKAhnLicBA2XGCe',
    label: 'WAV License',
  },
  // 32. Living On A Prayer - Unreleased Beat
  'af6af599-12d6-4d3f-841a-95debf93543a': {
    url: 'https://www.creem.io/payment/prod_7079KhkusWweGbbemWjjSS',
    label: 'WAV License',
  },
  // 33. Light Up The Room - Unreleased Beat
  '39e877c4-3582-4526-8919-2917fc94863a': {
    url: 'https://www.creem.io/payment/prod_4KaTejqDX72mmqgcoyh313',
    label: 'WAV License',
  },
  // 34. Into The Wild - Unreleased Beat
  'f2766e77-b261-42b0-a41a-b2d401f39c43': {
    url: 'https://www.creem.io/payment/prod_29jAlNTxGEFa8fU9a817gL',
    label: 'WAV License',
  },
  // 35. Into The Wild - Instrumental
  '504435fe-d9d6-41fb-9b26-8faee058ca65': {
    url: 'https://www.creem.io/payment/prod_3B61QXlqYOJybLiXW5E0OZ',
    label: 'Instrumental • WAV License',
  },
  // 36. Where The Dust Meet The Sky - Instrumental
  '17883ab9-eb21-4320-8067-7d815c08d826': {
    url: 'https://www.creem.io/payment/prod_5OApTB1CK76ONqYRhYwG46',
    label: 'Instrumental • WAV License',
  },
  // 37. Where The Dust Meet The Sky - Vocal
  'track_b380ac19': {
    url: 'https://www.creem.io/payment/prod_1I6bbhXAfo9KEf1rYHsVVE',
    label: 'WAV License',
  },
  // 38. The World Is Still Awake - Unreleased Beat
  'track_the_world_is_still_awake': {
    url: 'https://www.creem.io/payment/prod_7UPvFSeDS45rXAhDtHfBJt',
    label: 'WAV License',
  },
  // 39. The World Is Still Awake - Instrumental
  'e628d7fc-c7b9-421e-b53d-c596e4eff687': {
    url: 'https://www.creem.io/payment/prod_4XjN7xEn2tf1Ztp858Jd0E',
    label: 'Instrumental • WAV License',
  },
  // 39b. The World Is Still Awake - Acapella
  '64665d99-f988-42a4-aa60-3d082de57949': {
    url: 'https://www.creem.io/payment/prod_6vHd9ioGAjIhB2XoqonYOc',
    label: 'Acapella • WAV License',
  },
  // 40. I Can Feel It - Unreleased Beat
  '999fb67c-c1a3-4638-a1f3-12027c786fb8': {
    url: 'https://www.creem.io/payment/prod_1G1gQsvH6XxK3mALebTnKm',
    label: 'WAV License',
  },
  // 41. Hearthbeat à Paris - Released Beat
  '87ba5ec0-b0be-407a-88a4-77a9b0822539': {
    url: 'https://www.creem.io/payment/prod_7axDEdObXRqb3yvIAhVUXE',
    label: 'MP3 License',
  },
  // 42. Golden skies - Beat - WAV License Unreleased
  'db207c7c-f572-4665-9cf7-45f727f7c1ac': {
    url: 'https://www.creem.io/payment/prod_4FtzdqkqZILdgYgY6XPCSw',
    label: 'WAV License',
  },
  // 43. Golden skies - Instrumental - Unreleased
  '89c488a0-877e-4bb7-afbc-302606aca791': {
    url: 'https://www.creem.io/payment/prod_2uVMbTiOiTTJT0sPYataP8',
    label: 'Instrumental • WAV License',
  },
  // 44. Golden Hour State of Mind - Unreleased
  '29eac18c-5d4e-4178-a041-174eadd823b5': {
    url: 'https://www.creem.io/payment/prod_2jTTEC60avIszcBDOGES3P',
    label: 'WAV License',
  },
  // 45. Fire in the Night - Instrumental - Unreleased
  '41679036-ed3d-4646-94ff-51345e4f6077': {
    url: 'https://www.creem.io/payment/prod_10wPthlw0zQWwMIkBzaVON',
    label: 'Instrumental • WAV License',
  },
  // 46. Fire in the night - Beat - WAV License
  'a2ea1e9c-0f22-4335-8cb0-3eea343a1d0e': {
    url: 'https://www.creem.io/payment/prod_7arEvjXPThXEnb605ilDHW',
    label: 'WAV License',
  },
  // 47. Feel So Good - Unreleased Beat
  '91713d9a-7be9-4795-80a6-958c78fc1e76': {
    url: 'https://www.creem.io/payment/prod_1RVNoLlz0BKpHXgTkbybOk',
    label: 'WAV License',
  },
  // 48. Every Little Thing - Acapella - Unreleased
  'track_5b90ebef': {
    url: 'https://www.creem.io/payment/prod_6dObHFVdXcO1gtJOua4LX8',
    label: 'Acapella • WAV License',
  },
  // 49. Every Little Thing - Instrumental
  'track_6b1130ee': {
    url: 'https://www.creem.io/payment/prod_7JWelQPiyqqRriF7EYBQE3',
    label: 'Instrumental • WAV License',
  },
  // 50. Every Little Thing - Unreleased Beat
  'track_4e181532': {
    url: 'https://www.creem.io/payment/prod_BcDGlJLAXecaxjZSgYBTU',
    label: 'WAV License',
  },
  // 51. Etoile de Paris - Released Beat
  'f9a78a7b-ee96-48e1-8a4b-8bc5925ad143': {
    url: 'https://www.creem.io/payment/prod_4YD2yxVyOFMhDevm3aCnOF',
    label: 'MP3 License',
  },
  // 52. Electric Tonight - Instrumental
  '50e08d92-7d1a-420a-be61-e4be1df311a0': {
    url: 'https://www.creem.io/payment/prod_5gzo8WwEVnO8HlTlccDFd0',
    label: 'Instrumental • WAV License',
  },
  // 53. Electric Tonight - Unreleased Beat
  'd6be028a-4189-4992-a472-b2dc9b44da73': {
    url: 'https://www.creem.io/payment/prod_3rYv26WZqOyRMnEKdvCsVi',
    label: 'WAV License',
  },
  // 54. Electric Hearts - Instrumental
  '7a65b10c-8533-4b5d-8cc9-0be073372c5d': {
    url: 'https://www.creem.io/payment/prod_3GaFMJZ46S9Kl3eHRaae5J',
    label: 'Instrumental • WAV License',
  },
  // 55. Electric Hearts - Unreleased Beat
  '4901539b-783d-46bf-8612-527d910d1e15': {
    url: 'https://www.creem.io/payment/prod_6PzFnKh0leI4PQX7663lZq',
    label: 'WAV License',
  },
  // 56. Drive Me Home Tonight - Instrumental
  'track_f7daa68c': {
    url: 'https://www.creem.io/payment/prod_3t9vQLgf4SayOQ9mXbI1tK',
    label: 'Instrumental • WAV License',
  },
  // 57. Drive Me Home Tonight - Acapella
  'track_5184570d': {
    url: 'https://www.creem.io/payment/prod_1tqByFquue6bXAyd88Cwih',
    label: 'Acapella • WAV License',
  },
  // 58. Drive Me Home Tonight - Unreleased Beat
  'track_2c3e0804': {
    url: 'https://www.creem.io/payment/prod_4TipesmgYFHYVCmquUiVUJ',
    label: 'WAV License',
  },
  // 59. Dance avec moi ce soir - Beat - MP3 License
  'd8765a82-7c5f-42f2-b93a-1bf3641faeb8': {
    url: 'https://www.creem.io/payment/prod_6BjcWdew3KBwICJGtzWvX2',
    label: 'MP3 License',
  },
  // 60. Dancing into your heart - Beat - WAV License
  'track_a7836fe7': {
    url: 'https://www.creem.io/payment/prod_4iSYrP97aT5OQqC3mRFcnw',
    label: 'WAV License',
  },
  // 61. Dancing Into Your Heart - Instrumental
  'track_3b4e6b4c': {
    url: 'https://www.creem.io/payment/prod_6aFYPtt2YbdTimyCJEXuQk',
    label: 'Instrumental • WAV License',
  },
  // 62. Dancing Into Your Heart - Acapella
  'track_02e84f6b': {
    url: 'https://www.creem.io/payment/prod_16eBgXCJDxQwawiPPKPn5K',
    label: 'Acapella • WAV License',
  },
  // 63. City After Dark - WAV License UNRELEASED
  '712a6bcb-a70f-447a-8540-032bba905db8': {
    url: 'https://www.creem.io/payment/prod_7VkJ59ZFYiDFofjKJwO6TU',
    label: 'WAV License',
  },
  // 64. Chasing The Horizon - Complete Song
  'd8671a4f-0327-48fd-a9ff-c826f6fa2982': {
    url: 'https://www.creem.io/payment/prod_32JNc7EYTnZJMFKHzAq3vp',
    label: 'Complete Song • WAV License',
  },
  // 65. Chasing The Horizon - Instrumental
  '9d89e0b8-14fb-406a-af5c-5966424ad62a': {
    url: 'https://www.creem.io/payment/prod_45iMn8YvC2Cg9QPpahzv3n',
    label: 'Instrumental • WAV License',
  },
  // 66. C'est plus fort que l'amour - Beat - MP3 License (Released)
  '60494531-d6d1-4796-95d1-ddec2cf89c9e': {
    url: 'https://www.creem.io/payment/prod_1lVIO3G270kuHMy1XWgEH3',
    label: 'MP3 License',
  },
  // 67. Born For The Ride - License - Unreleased
  'ef230398-bbd9-4209-836a-5051301ae45a': {
    url: 'https://www.creem.io/payment/prod_2ZIIEXB3kYRZmPDa21UZPw',
    label: 'WAV License',
  },
  // 68. Born For The Ride - Instrumental
  '312b2107-e033-42b8-908d-08e288b799f4': {
    url: 'https://www.creem.io/payment/prod_tbiT9odo2V4ci4mdars8u',
    label: 'Instrumental • WAV License',
  },
  // 69. Beyond the city lights - Beat - WAV License
  '497d5519-d482-4bf7-883b-f0b4ea3cc244': {
    url: 'https://www.creem.io/payment/prod_5trCQL3divQ3ahOTd9HJQg',
    label: 'WAV License',
  },
  // 70. Beyond the city lights - Instrumental
  'a137d502-b344-4af1-8c57-7619b2d95d89': {
    url: 'https://www.creem.io/payment/prod_4lrwXmXupHeGwGxnBYPqCO',
    label: 'Instrumental • WAV License',
  },
  // 71. Best Part of My Day - Instrumental
  'track_75567a56': {
    url: 'https://www.creem.io/payment/prod_nF6NguEyJlRYGXNTjKEt5',
    label: 'Instrumental • WAV License',
  },
  // 72. Best part of my day - Acapella - Vocals Only
  'track_67e4d914': {
    url: 'https://www.creem.io/payment/prod_3BNCDLWnSNBj5w05Idhg82',
    label: 'Acapella • WAV License',
  },
  // 73. Best part of my day - Beat
  'track_2ac34f71': {
    url: 'https://www.creem.io/payment/prod_6yyQFVIsDhHAxG3OijMfCi',
    label: 'WAV License',
  },
  // 73b. Back to the fire - Unreleased Beat
  'track_back_to_the_fire': {
    url: 'https://www.creem.io/payment/prod_5eXITxgiNTnAtslE5PQwuF',
    label: 'WAV License',
  },
  // 74. Ashes on the highway - Beat - WAV License
  'b854b816-3784-436b-bb88-4b2aff4e656b': {
    url: 'https://www.creem.io/payment/prod_52vumla0bsLJylyea329Gi',
    label: 'WAV License',
  },
  // 75. After The Storm - Beat - WAV License
  '4c2ff5c1-0fce-4680-a062-c202224b3967': {
    url: 'https://www.creem.io/payment/prod_4VXyFaaciVcJZTWZlFX2Rz',
    label: 'WAV License',
  },
  // 76. After the last dance - Beat - WAV License
  'f1cc0d4b-1852-41af-961a-8159c4f36fb8': {
    url: 'https://www.creem.io/payment/prod_2TI8Q4FZLGjEY7TbLSAlrt',
    label: 'WAV License',
  },

  // --- NEWLY ADDED & RECENT LINKS ---
  '465a3a92-da44-4fc0-986e-380dd8464e88': {
    url: 'https://www.creem.io/payment/prod_6bz4JuPYuYZ9vlnSrQ2hus',
    label: 'MP3 License',
  },
  'e4024213-f0e3-4684-b3b2-49a83288ce74': {
    url: 'https://www.creem.io/payment/prod_5wtNitK7YWZZ44aNBD7O4M',
    label: 'MP3 License',
  },
  '0ecfca2e-418d-4f6e-bf74-b05ae66aa133': {
    url: 'https://www.creem.io/payment/prod_fWZPCrMpgrfYJTuHxDtZ4',
    label: 'MP3 License',
  },
  '1e949267-e951-4eb3-af4e-47a6e4116c26': {
    url: 'https://www.creem.io/payment/prod_3TkzjxwTdTWT0KuIbSc7jC',
    label: 'MP3 License',
  },
  'track_5c7463ab': {
    url: 'https://www.creem.io/payment/prod_4kTC5jqWuHK1e7HzEkyHTD',
    label: 'MP3 License',
  },
  '31d0ec9e-4a94-438e-9690-228941852d5a': {
    url: 'https://www.creem.io/payment/prod_5joTMF0LOgXTzrdHJ4ZWwa',
    label: 'WAV License',
  },
  '9ce4b046-2173-4336-8268-fe504cf449c4': {
    url: 'https://www.creem.io/payment/prod_4IKWjdLjuvpnrVZRy0ZNJ0',
    label: 'Acapella • WAV License',
  },
  'c38202ea-dcd1-4e69-806a-10721eb61643': {
    url: 'https://www.creem.io/payment/prod_3jTj29LFIJejjrq5RSrtZw',
    label: 'Acapella • WAV License',
  },
  '2397cfc4-170a-418c-84e2-6e706b781138': {
    url: 'https://www.creem.io/payment/prod_6gYn0hhrPLaNdrXnkrOtfg',
    label: 'WAV License',
  },
  '4ee02e82-8314-436e-bc26-638c1fa354b0': {
    url: 'https://www.creem.io/payment/prod_1Et4bWUJcKSDNiO0cdlzY7',
    label: 'WAV License',
  },
  '63d716f4-15bc-4099-93bc-feef61c1d609': {
    url: 'https://www.creem.io/payment/prod_7MdBBqen7IsnV0T1BdaNf3',
    label: 'WAV License',
  },
  '74bd8109-21db-407e-b189-6aa20c918b26': {
    url: 'https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe',
    label: 'WAV License',
  },
  '190a3728-2e21-473e-97cc-8e3f03d86045': {
    url: 'https://www.creem.io/payment/prod_4FCDwzgyqm85RImhyHrBfi',
    label: 'WAV License',
  },
  '3000bd5c-ce8c-4ae4-a35b-6d7876b9dc19': {
    url: 'https://www.creem.io/product/prod_4r9lmFCXE0ZUKqTTXPicfV',
    label: 'WAV License',
  },
  '07573d49-5f46-4712-92b8-c843bdaec886': {
    url: 'https://www.creem.io/payment/prod_3LNiJEGKgjyBENpZLznVi1',
    label: 'WAV License',
  },
  'track_38aab3f8': {
    url: 'https://www.creem.io/payment/prod_QGL2gJJn76bGiJQYv8CWD',
    label: 'WAV License',
  },
  'track_c06907b8': {
    url: 'https://www.creem.io/payment/prod_5ECxJc7PXPT3mzy1EIGZzU',
    label: 'Instrumental • WAV License',
  },
  'track_0fc20a65': {
    url: 'https://www.creem.io/payment/prod_7UKFp1VPqPPYgYEeYB0PJU',
    label: 'Acapella • WAV License',
  },
  'track_5a3a1b1c': {
    url: 'https://www.creem.io/payment/prod_2B1SY3w1KerFM8XfP4eIu9',
    label: 'WAV License',
  },
  'track_7dd0753a': {
    url: 'https://www.creem.io/payment/prod_h3VWaz1MSktrWWhm8KTKC',
    label: 'WAV License',
  },
  'track_f8722a9a': {
    url: 'https://www.creem.io/payment/prod_3bqYoNNSwimGyr5TUww9cf',
    label: 'WAV License',
  },
  'track_d7bd1ce2': {
    url: 'https://www.creem.io/payment/prod_1Z2Fl84BTDPO1cZ50klc3M',
    label: 'Instrumental • WAV License',
  },
  'track_fa7097ad': {
    url: 'https://www.creem.io/payment/prod_6kyDOaTB0F815c2uD0OSBm',
    label: 'Acapella • WAV License',
  },
  'track_b13392c7': {
    url: 'https://www.creem.io/payment/prod_2tFrQ0LUW7xWaRQEU9zSZY',
    label: 'Instrumental • WAV License',
  },
  'track_1d387347': {
    url: 'https://www.creem.io/payment/prod_442T1MYMaKQqJNgcH1Iyvu',
    label: 'Acapella • WAV License',
  },
  'track_3302c5e5': {
    url: 'https://www.creem.io/payment/prod_6FkNgsvIgtkbAMuptXaZTV',
    label: 'Acapella • WAV License',
  },
  'track_cf778ca9': {
    url: 'https://www.creem.io/payment/prod_7h9PGl0ji9lcaW3XytcFQS',
    label: 'Instrumental • WAV License',
  },
  'track_04644b50': {
    url: 'https://www.creem.io/payment/prod_KL0VR0dyEp9CO5PPzKiQq',
    label: 'WAV License',
  },
  // Newly requested links:
  'df7515ab-d64d-414e-83ce-658b22a0090e': {
    url: 'https://www.creem.io/payment/prod_746yM41bNFil2XwMuE1eTI',
    label: 'WAV License',
  },
  'df24ad30-1771-47d9-b5c9-30cb0b35ec23': {
    url: 'https://www.creem.io/payment/prod_wFx3pwu0pVKudzlVtWN7m',
    label: 'WAV License',
  },
  'db75ac05-ef0e-4e54-be5e-32944393da51': {
    url: 'https://www.creem.io/payment/prod_1oOMDvzt1BXnblNLylbLbY',
    label: 'WAV License',
  },
  // Where Love Leads (Acapella & Instrumental)
  'track_fab92970': {
    url: 'https://www.creem.io/payment/prod_1baZvjiV7NTVuuoAPDFvpa',
    label: 'Acapella • WAV License',
  },
  'track_15bde57f': {
    url: 'https://www.creem.io/payment/prod_7bXEcxvNHMrhk820FPZzW0',
    label: 'Instrumental • WAV License',
  },
  // You Turned My World Around (Beat, Instrumental, Acapella)
  'track_18d0bafc': {
    url: 'https://www.creem.io/payment/prod_uNqRGkNlaldl1Iln67dn2',
    label: 'WAV License',
  },
  'track_b634cc23': {
    url: 'https://www.creem.io/payment/prod_2sSwQ2Ez1QJkiaZimD6fMl',
    label: 'Instrumental • WAV License',
  },
  'track_e0b9eb99': {
    url: 'https://www.creem.io/payment/prod_12ZkQNdRlEyNR3CLGhTgmS',
    label: 'Acapella • WAV License',
  },
  // All Released tracks from les_liens_creem_released
  '4e9f91ab-cf0f-4a51-a1ce-f0a855591a10': {
    url: 'https://www.creem.io/payment/prod_6gqIUjcjvl3om89mBvO2Bk',
    label: 'MP3 License',
  },
  'f9e98d32-f785-4bbb-94d7-011e73ccd67c': {
    url: 'https://www.creem.io/payment/prod_2NraVUv9wPnFi1s8hyegfH',
    label: 'MP3 License',
  },
  '886ef61c-0a45-4931-93c7-9e6f301636c4': {
    url: 'https://www.creem.io/payment/prod_4g5hLT2q1T9QhD0AyB2YkA',
    label: 'MP3 License',
  },
  'c94183e8-5cec-4da9-95dd-31bae7676aef': {
    url: 'https://www.creem.io/payment/prod_6IPfvX1TzkpAfda1TmEOAg',
    label: 'MP3 License',
  },
  'f047d802-ee11-4cb1-b97e-357d2fb77796': {
    url: 'https://www.creem.io/payment/prod_62l9MCkv9JwvdySKkWh4TF',
    label: 'MP3 License',
  },
  '5a3299e3-e29a-45a7-b4d4-5930bf6b161f': {
    url: 'https://www.creem.io/payment/prod_5hj5R6zpE19Y7pLxcltebp',
    label: 'MP3 License',
  },
  '0f154a2b-a97a-463c-8b31-7077388f7c1f': {
    url: 'https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5',
    label: 'MP3 License',
  },
  '3b81dd88-a76b-4464-baca-1d548a6dca7a': {
    url: 'https://www.creem.io/payment/prod_20H4fnK8d6aAzBwJTw3ggE',
    label: 'MP3 License',
  },
  'c51a56fc-4665-4dab-975d-fae0f972221b': {
    url: 'https://www.creem.io/payment/prod_3L4IuzE1e9U3Tl62MKYCWs',
    label: 'MP3 License',
  },
  '94ed6c71-15eb-45f7-a538-68a2523832b4': {
    url: 'https://www.creem.io/payment/prod_2o4stZRNHpGQtwzlwEqPBd',
    label: 'MP3 License',
  },
  '6c0c5868-0d42-4994-a98d-40daa59dfd1a': {
    url: 'https://www.creem.io/payment/prod_1KmQl7qBwEC4fZrZPFA0ef',
    label: 'MP3 License',
  },
  'f41a34f0-9fd0-48f7-b215-848ca5938e35': {
    url: 'https://www.creem.io/payment/prod_19lqmTetKcGbOYQJfoWKik',
    label: 'MP3 License',
  },
  '1d68247f-074c-46ba-98f6-c37f05fafdfa': {
    url: 'https://www.creem.io/payment/prod_7fHsxRtneAIVOIpVSEyyby',
    label: 'MP3 License',
  },
  'd6c629cc-50eb-49cc-9866-67461ec3da31': {
    url: 'https://www.creem.io/payment/prod_1wHiZb8BEU0u4AZdNUiKLt',
    label: 'MP3 License',
  },
  'f9f26690-b302-43ac-a4d4-60e947e50e25': {
    url: 'https://www.creem.io/payment/prod_4I6XItBbdBJ9u1fn1Daxzo',
    label: 'MP3 License',
  },
  'cfca0618-55e1-49df-97c0-3f7074fc1807': {
    url: 'https://www.creem.io/payment/prod_6fCyQDqNwIHa9n1iJjpyS',
    label: 'MP3 License',
  },
  'a6fdfdc1-1853-4de2-ab81-5d057326de21': {
    url: 'https://www.creem.io/payment/prod_5EVGnDq9rrnwTbgn55lpF',
    label: 'MP3 License',
  },
  'dacebe9e-7204-4a38-871e-e12d7bc7c453': {
    url: 'https://www.creem.io/payment/prod_2UpVWFt8sAXrg3yFCDbTY3',
    label: 'MP3 License',
  },
  '6ec6a2d0-faed-416c-9f72-832b91cb8b8c': {
    url: 'https://www.creem.io/payment/prod_1xqB5mDIelhvjlNWH4RvmI',
    label: 'MP3 License',
  },
  'c9216d41-26e7-4f89-ac67-8ca0fc87e623': {
    url: 'https://www.creem.io/payment/prod_6Vj71AoSjcGKsLqmuHKvl9',
    label: 'MP3 License',
  },
  '0b06b17d-6ce0-4370-a5f0-b7e0daaa9e05': {
    url: 'https://www.creem.io/payment/prod_5a4K7SJ5ECr2Eui1hwCt78',
    label: 'MP3 License',
  },
  '8b7091fa-cb13-4a52-b681-f8ae1d944768': {
    url: 'https://www.creem.io/payment/prod_5KY0ucCPFrUvZmQ0cjb08e',
    label: 'MP3 License',
  },
  '2ac0ddcf-c7fc-44eb-8da8-6ff957c413e9': {
    url: 'https://www.creem.io/payment/prod_G8EMSw4H2ZXqXHRSzLQPK',
    label: 'MP3 License',
  },
  'f27a919b-4da4-4218-9929-070f94583565': {
    url: 'https://www.creem.io/payment/prod_32BwAGUIFpZQyqpzMHgGbx',
    label: 'MP3 License',
  },
  'ce2b2c0f-9705-4ca9-b820-363affe400d2': {
    url: 'https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe',
    label: 'WAV License',
  },
  '7654c940-09bc-494b-bb07-171a70164719': {
    url: 'https://www.creem.io/payment/prod_192ONnZmYyUtMt5DQV1iDg',
    label: 'MP3 License',
  },
  // Live catalog additions synced from fallen75.com
  'track-1796733993372': {
    url: 'https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B',
    label: 'WAV License',
  },
  'track_1797104153881': {
    url: 'https://www.creem.io/payment/prod_aJe3TMScnER9HTpapmBTQ',
    label: 'WAV License',
  },
  'track_1797104358498': {
    url: 'https://www.creem.io/payment/prod_1OQ7XK3nrQ4mZNjaI4Z7h7',
    label: 'WAV License',
  },
  'track_1797105487063': {
    url: 'https://www.creem.io/payment/prod_7Yi9y06c8goVniu0SEkewo',
    label: 'WAV License',
  },
  'track_1797159598343': {
    url: 'https://www.creem.io/payment/prod_2p9gQyk2XEcQnoXxKse2mg',
    label: 'WAV License',
  },
  'track_1797025208849': {
    url: 'https://www.creem.io/payment/prod_32JNc7EYTnZJMFKHzAq3vp',
    label: 'WAV License',
  },
};

export function normalizeTrackTitle(str?: string): string {
  return (str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`]/g, "'")
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const ON_GUETTE_LHORIZON_STEM_LINKS = {
  chanson: 'https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B',
  instrumental: 'https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh',
  acapella: 'https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn',
  stemsMidi: 'https://www.creem.io/product/prod_3D45T3I1rx1EX5ESc4zIYO',
} as const;

const CHASING_THE_HORIZON_PROD_IDS = [
  'prod_32JNc7EYTnZJMFKHzAq3vp',
  'prod_45iMn8YvC2Cg9QPpahzv3n',
  'prod_7bX3R3EEw8BZR46yupeu9o',
] as const;

const ON_GUETTE_LHORIZON_PROD_IDS = [
  'prod_7dBfrzB73J7cz6ufj7609B',
  'prod_1js7Yk1dTDfWa5fq6pnrh',
  'prod_4aaL8D0FDBYRnDBOWuOvdn',
  'prod_3D45T3I1rx1EX5ESc4zIYO',
] as const;

export function isOnGuetteLHorizonTitle(title?: string): boolean {
  const t = normalizeTrackTitle(title);
  return t.includes("on guette l'horizon") || t.includes('on guette l horizon');
}

export function isChasingTheHorizonTitle(title?: string): boolean {
  const t = normalizeTrackTitle(title);
  return t.includes('chasing the horizon');
}

export function isLeakedCrossSongUrl(title?: string, url?: string): boolean {
  if (!url) return false;
  const isChasing = isChasingTheHorizonTitle(title);
  const isGuette = isOnGuetteLHorizonTitle(title);
  if (!isChasing && CHASING_THE_HORIZON_PROD_IDS.some((pid) => url.includes(pid))) {
    return true;
  }
  if (!isGuette && ON_GUETTE_LHORIZON_PROD_IDS.some((pid) => url.includes(pid))) {
    return true;
  }
  return false;
}

export const R2_COVER_MAP: Record<string, string> = {
  'after the last dance': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_150715.jpg',
  'after the storm': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_155551.jpg',
  'ashes on the highway': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_163306.jpg',
  'back to the fire': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_164614.jpg',
  'best part of my day': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_165254.jpg',
  'beyond the city': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_170733.jpg',
  'c\'est plus fort': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180804.jpg',
  'chasing the horizon': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797025152291_chasing_the_horizon.jpg',
  'city after dark': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_141826.jpg',
  'cite after dark': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_141826.jpg',
  'dancing into your heart': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_142900.jpg',
  'dance avec moi': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_144109.jpg',
  'drive me home': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_152043.jpg',
  'electric hearts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_153709.jpg',
  'electric tonight': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_154625.jpg',
  'etoile de paris': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160239.jpg',
  'every little thing': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160944.jpg',
  'evry little thing': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_160944.jpg',
  'feel so good': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_162459.jpg',
  'fire in the night': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_163043.jpg',
  'golden hour': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_164255.jpg',
  'golden skies': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_165357.jpg',
  'hearth beat': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_170828.jpg',
  'hearthbeat': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_170828.jpg',
  'i can feel it': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_171417.jpg',
  'ican feel it': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_171417.jpg',
  'the world is still awake': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_172153.jpg',
  'where the dust': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_174153.jpg',
  'into the wild': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_175850.jpg',
  'light up the room': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_181639.jpg',
  'living on a prayer': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_182432.jpg',
  'lost in the lights': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_183155.jpg',
  'lost in the night': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_183155.jpg',
  'love found us': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_184537.jpg',
  'love looks good': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_190352.jpg',
  'make our own sunshine': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_191805.jpg',
  'midnight radio': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_193539.jpg',
  'mon amour': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_195006.jpg',
  'monday feels': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_201236.jpg',
  'neon hearts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261127_204656.jpg',
  'no sleep tonight': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_151808.jpg',
  'no way back': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_164548.jpg',
  'nos levres': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_165255.jpg',
  'nothing can stop us': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_170358.jpg',
  'now you came back': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_174402.jpg',
  'on s\'est aimè': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_175032.jpg',
  'on s\'est aime': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_175032.jpg',
  'one more song': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_180026.jpg',
  'reine de mon coeur': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_182058.jpg',
  'rich girl': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_183400.jpg',
  'run until the morning': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261130_190236.jpg',
  'where love leads': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_142948.jpg',
  'you turned my world around': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_144558.jpg',
  'ya waldin fhem': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_150111.jpg',
  'when the lights go down': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152136.jpg',
  'where the road ends': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_152958.jpg',
  'tonight we run': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_154708.jpg',
  'tiens bon': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_160000.jpg',
  'the last man standing': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161123.jpg',
  'somewhere we belong': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_161612.jpg',
  'sous les ponts': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_164159.jpg',
  'runaway lights': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_165048.jpg',
  'nos deux': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_170036.jpg',
  'tu es ma chanson': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_181137.jpg',
  'your name in the wall': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_182322.jpg',
  'we have the sun': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_184153.jpg',
  'valerie my love': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_185247.jpg',
  'un amour de nuit': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261202_190301.jpg',
  'dust on my boots': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/ChatGPT%20Image%201%20sept.%202026%2C%2013_17_31.png',
  'velvet signals': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/Velvet_Signals_3000x3000.jpg',
  'what the road took': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/what%20the%20road%20took.jpg',
  'what the rood took': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/what%20the%20road%20took.jpg',
  'tonight feel like forever': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/tonight%20feel%20like%20for%20ever.jpg',
  'tonight feels like forever': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/tonight%20feel%20like%20for%20ever.jpg',
  'under the city lights': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/under%20the%20city%20lights.jpg',
  'we own this night': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/we%20own%20this%20night.jpg',
  'no more may be': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/NO%20MORE%20MAY%20BE.jpg',
  'born for the ride': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/image_20261204_113743.jpg',
  'tu es a moi': '/covers/image_20261204_132250.jpg',
  'tu es partie sans bruit': '/covers/image_20261204_132251.jpg',
  'tu es parti sans bruit': '/covers/image_20261204_132251.jpg',
  'the town we left behind': '/covers/image_20261204_132252_2.jpg',
  'ton parfum sur mon echarpe': '/covers/image_20261204_132252_1.jpg',
  'sans me dire pourquoi': '/covers/image_20261204_132250_2.jpg',
  "t'as du faire un choix": '/covers/image_20261204_132257.jpg',
  'par hasard': '/covers/image_20261204_132257_1.jpg',
  'on est bien': '/covers/image_20261204_132250_1.jpg',
  "on dance c'est tout": '/covers/image_20261204_132251_1.jpg',
  "on danse c'est tout": '/covers/image_20261204_132251_1.jpg',
  'mon coeur battait pour toi': '/covers/image_20261204_132252.jpg',
  "les mots qu'on a pas dit": '/covers/image_20261204_132256_1.jpg',
  'midnight in paris': '/covers/image_20261204_132256.jpg',
  "l'amour n'est qu'illusion": '/covers/image_20261204_132251_3.jpg',
  "l'amour n'est qu'une illusion": '/covers/image_20261204_132251_3.jpg',
  'i saw you dancing': '/covers/image_20261204_132315.jpg',
  'dardih chawi': '/covers/image_20261204_132320.jpg',
  'dance dance encore': '/covers/image_20261204_132314_3.jpg',
  'cette nuit est a nous': '/covers/image_20261204_132315_2.jpg',
  "c'est une evidence": '/covers/image_20261204_132314_1.jpg',
  'blackboard heart': '/covers/image_20261204_132315_1.jpg',
  "alors comme t'es partie": '/covers/image_20261204_132314_2.jpg',
  "on guette l'horizon": 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796733944756_image_20261208_134049.jpg',
  "when you're in my arms": 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797104055630_when_you_re_in_my_arms.jpg',
  'under the same stars': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797104272890_Under_the_same_stars.jpg',
  'i still feel you': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797105478596_Istill_feel_you.jpg',
  'forever starts tonight': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1797159566356_Forever_stars_tonight.jpg',
  'ton sourire est une lumiere': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796673692040_image_20261204_171309.jpg',
  'instrumental': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/instrumental%20(2).jpg',
  'on va ecrire notre histoire': 'https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/covers/1796673962589_image_20261204_132250_3.jpg',
  'aux caraibes avec toi': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/image_20261204_132314.jpg',
  'aux caraibe avec toi': 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/image_20261204_132314.jpg',
};

const DEFAULT_FALLBACK_COVER = 'https://pub-3fa143e429d44664aaa8a5186a2d0cdd.r2.dev/covers/image_20261126_180225.jpg';

export function resolveEmbeddedCover(url?: string): string | undefined {
  if (!url) return undefined;
  if (url.startsWith('/covers/')) {
    const filename = url.split('/').pop() || '';
    const cleanName = filename.replace(/^\d+_/, '');
    return cleanName ? `/covers/${cleanName}` : url;
  }
  return undefined;
}

export function getR2CoverForTrack(title: string, currentCover?: string): string {
  // Never persist temporary blob: URLs that vanish after Refresh
  const cleanCover = currentCover && !currentCover.startsWith('blob:') ? currentCover.trim() : '';

  // 1. Always give #1 priority to any cover chosen in Admin / Edition (inline base64, embedded cover, or custom R2/media URL)
  if (cleanCover.startsWith('data:image/')) {
    return cleanCover;
  }

  const embeddedFromCurrent = resolveEmbeddedCover(cleanCover);
  if (embeddedFromCurrent) {
    return embeddedFromCurrent;
  }

  if (
    cleanCover &&
    (cleanCover.startsWith('/covers/') ||
      cleanCover.startsWith('/api/media/') ||
      cleanCover.startsWith('/uploads/') ||
      (cleanCover.startsWith('https://') &&
        !cleanCover.includes('unsplash.com') &&
        cleanCover !== DEFAULT_FALLBACK_COVER))
  ) {
    return resolveEmbeddedCover(cleanCover) || cleanCover;
  }

  // 2. Fallback to canonical R2_COVER_MAP by accent-normalized, lowercase title
  const normalizedTitle = normalizeTrackTitle(title);

  for (const [key, url] of Object.entries(R2_COVER_MAP)) {
    const normalizedKey = normalizeTrackTitle(key);
    if (normalizedKey && normalizedTitle.includes(normalizedKey)) {
      return resolveEmbeddedCover(url) || url;
    }
  }

  return DEFAULT_FALLBACK_COVER;
}

export function getTrackCreemLink(track: {
  id?: string;
  title?: string;
  status?: string;
  price?: number;
  creemUrl?: string;
  creemLabel?: string;
  adminModified?: boolean;
}): TrackCreemLink | null {
  const isRichGirl =
    track.id === '6e2f649b-7195-4f3b-afdf-48c772731e1a' ||
    (track.title && track.title.toLowerCase().includes('rich girl'));
  const isOnSestAime =
    track.id === '8f561856-be66-47de-8ec7-d45936a99a28' ||
    (track.title && track.title.toLowerCase().includes("on s'est aim"));
  const isSomewhereWeBelong =
    track.id === '74bd8109-21db-407e-b189-6aa20c918b26' ||
    track.id === 'ce2b2c0f-9705-4ca9-b820-363affe400d2' ||
    (track.title &&
      (track.title.toLowerCase().includes('somewhere we belong') ||
        track.title.toLowerCase().includes('sous les ponts')));

  // Reject leaked fallback URLs and cross-song leaked URLs (e.g. Chasing the horizon on On guette l'horizon)
  const isLeakedFallback =
    (!isRichGirl && track.creemUrl?.includes('prod_6dUbQMHt3LYZ5lB2BHSJay')) ||
    (!isOnSestAime && track.creemUrl?.includes('prod_2ImThS2V8ymikfKpEZbaPg')) ||
    (!isSomewhereWeBelong && track.creemUrl?.includes('prod_3s1qg9WF6BsrfLot3WXcUe')) ||
    track.creemUrl?.includes('prod_7kcKZnJ8lwBorM0zHm5DLg') ||
    isLeakedCrossSongUrl(track.title, track.creemUrl);

  if (
    track.adminModified &&
    track.creemUrl &&
    track.creemUrl.startsWith('https://') &&
    !isLeakedFallback
  ) {
    return {
      url: track.creemUrl,
      label:
        track.creemLabel ||
        (track.id && TRACK_CREEM_LINKS[track.id]?.label) ||
        (track.status === 'released' ? 'MP3 License' : 'WAV License'),
    };
  }

  // Explicitly Coming Soon (no Default Creem link yet, unless Admin added a custom creemUrl)
  if (
    track.id === 'track_e8cec7af' ||
    track.id === '4cb8afc8-349b-4d6f-b391-2d01c13d7442' ||
    (track.title &&
      (track.title.toLowerCase().includes('tu as rougi') ||
        track.title.toLowerCase().includes('sous les toits')))
  ) {
    if (track.creemUrl && track.creemUrl.startsWith('https://') && !isLeakedFallback) {
      return {
        url: track.creemUrl,
        label: track.creemLabel || (track.status === 'released' ? 'MP3 License' : 'WAV License'),
      };
    }
    return null;
  }

  if (track.id && TRACK_CREEM_LINKS[track.id]) {
    return TRACK_CREEM_LINKS[track.id];
  }
  if (track.title) {
    const t = normalizeTrackTitle(track.title);
    if (t.includes('now you came back')) {
      return { url: 'https://www.creem.io/payment/prod_192ONnZmYyUtMt5DQV1iDg', label: 'MP3 License' };
    }
    if (t.includes('sous les ponts')) {
      return { url: 'https://www.creem.io/payment/prod_3s1qg9WF6BsrfLot3WXcUe', label: 'WAV License' };
    }
    if (t.includes("alors comme t'es partie")) {
      return { url: 'https://www.creem.io/payment/prod_6gqIUjcjvl3om89mBvO2Bk', label: 'MP3 License' };
    }
    if (t.includes('aux caraibes avec toi')) {
      return { url: 'https://www.creem.io/payment/prod_2NraVUv9wPnFi1s8hyegfH', label: 'MP3 License' };
    }
    if (t.includes('black board heart') || t.includes('blackboard heart') || t.includes('blackboeard heart')) {
      return { url: 'https://www.creem.io/payment/prod_4g5hLT2q1T9QhD0AyB2YkA', label: 'MP3 License' };
    }
    if (t.includes("c'est une evidence")) {
      return { url: 'https://www.creem.io/payment/prod_6IPfvX1TzkpAfda1TmEOAg', label: 'MP3 License' };
    }
    if (t.includes('cette nuit est a nous')) {
      return { url: 'https://www.creem.io/payment/prod_62l9MCkv9JwvdySKkWh4TF', label: 'MP3 License' };
    }
    if (t.includes('dance dance encore')) {
      return { url: 'https://www.creem.io/payment/prod_5hj5R6zpE19Y7pLxcltebp', label: 'MP3 License' };
    }
    if (t.includes('dardih chawi')) {
      return { url: 'https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5', label: 'MP3 License' };
    }
    if (t.includes('i saw you dancing')) {
      return { url: 'https://www.creem.io/payment/prod_20H4fnK8d6aAzBwJTw3ggE', label: 'MP3 License' };
    }
    if (t.includes('jai ecrit ton nom partout')) {
      return { url: 'https://www.creem.io/payment/prod_3L4IuzE1e9U3Tl62MKYCWs', label: 'MP3 License' };
    }
    if (t.includes("l'amour n'est qu'une illusion") || t.includes("l'amour n'est qu'illusion")) {
      return { url: 'https://www.creem.io/payment/prod_2o4stZRNHpGQtwzlwEqPBd', label: 'MP3 License' };
    }
    if (t.includes("les mots qu'on a pas dit")) {
      return { url: 'https://www.creem.io/payment/prod_1KmQl7qBwEC4fZrZPFA0ef', label: 'MP3 License' };
    }
    if (t.includes('midnight in paris')) {
      return { url: 'https://www.creem.io/payment/prod_19lqmTetKcGbOYQJfoWKik', label: 'MP3 License' };
    }
    if (t.includes('mo coeur battait') || t.includes('mon coeur battait')) {
      return { url: 'https://www.creem.io/payment/prod_7fHsxRtneAIVOIpVSEyyby', label: 'MP3 License' };
    }
    if (t.includes("on dance c'est tout")) {
      return { url: 'https://www.creem.io/payment/prod_1wHiZb8BEU0u4AZdNUiKLt', label: 'MP3 License' };
    }
    if (t.includes('onest bien') || t.includes('on est bien')) {
      return { url: 'https://www.creem.io/payment/prod_4I6XItBbdBJ9u1fn1Daxzo', label: 'MP3 License' };
    }
    if (t.includes('on va ecrire notre histoire')) {
      return { url: 'https://www.creem.io/payment/prod_6fCyQDqNwIHa9n1iJjpyS', label: 'MP3 License' };
    }
    if (t.includes('par hasard')) {
      return { url: 'https://www.creem.io/payment/prod_5EVGnDq9rrnwTbgn55lpF', label: 'MP3 License' };
    }
    if (t.includes('sans me dire pourquoi')) {
      return { url: 'https://www.creem.io/payment/prod_2UpVWFt8sAXrg3yFCDbTY3', label: 'MP3 License' };
    }
    if (t.includes("t'as du faire")) {
      return { url: 'https://www.creem.io/payment/prod_1xqB5mDIelhvjlNWH4RvmI', label: 'MP3 License' };
    }
    if (t.includes('the town we left behind')) {
      return { url: 'https://www.creem.io/payment/prod_6Vj71AoSjcGKsLqmuHKvl9', label: 'MP3 License' };
    }
    if (t.includes('ton parfum sur mon echarpe')) {
      return { url: 'https://www.creem.io/payment/prod_5a4K7SJ5ECr2Eui1hwCt78', label: 'MP3 License' };
    }
    if (t.includes('tu es partie sans bruit') || t.includes('tu es paertie sans bruit')) {
      return { url: 'https://www.creem.io/payment/prod_5KY0ucCPFrUvZmQ0cjb08e', label: 'MP3 License' };
    }
    if (t.includes('ton sourire est une lumiere')) {
      return { url: 'https://www.creem.io/payment/prod_G8EMSw4H2ZXqXHRSzLQPK', label: 'MP3 License' };
    }
    if (t.includes('tu es a moi')) {
      return { url: 'https://www.creem.io/payment/prod_32BwAGUIFpZQyqpzMHgGbx', label: 'MP3 License' };
    }
    if (t.includes('un amour de nuit')) {
      return { url: 'https://www.creem.io/payment/prod_6bz4JuPYuYZ9vlnSrQ2hus', label: 'MP3 License' };
    }
    if (t.includes('valerie my love') || t.includes('vlerie my love')) {
      return { url: 'https://www.creem.io/payment/prod_5wtNitK7YWZZ44aNBD7O4M', label: 'MP3 License' };
    }
    if (t.includes('we have the sun')) {
      return { url: 'https://www.creem.io/payment/prod_fWZPCrMpgrfYJTuHxDtZ4', label: 'MP3 License' };
    }
    if (t.includes('your name in the wall')) {
      return { url: 'https://www.creem.io/payment/prod_3TkzjxwTdTWT0KuIbSc7jC', label: 'MP3 License' };
    }
    if (t.includes('tu es ma chanson')) {
      return { url: 'https://www.creem.io/payment/prod_4kTC5jqWuHK1e7HzEkyHTD', label: 'MP3 License' };
    }
    if (t.includes('rich girl')) {
      return { url: 'https://www.creem.io/payment/prod_6dUbQMHt3LYZ5lB2BHSJay', label: 'MP3 License' };
    }
    if (t.includes('mon amour')) {
      return { url: 'https://www.creem.io/payment/prod_2aIo4NpdGx6Wd8J2mPcrJ4', label: 'MP3 License' };
    }
    if (t.includes('etoile de paris')) {
      return { url: 'https://www.creem.io/payment/prod_4YD2yxVyOFMhDevm3aCnOF', label: 'MP3 License' };
    }
    if (t.includes("on s'est aime")) {
      return { url: 'https://www.creem.io/payment/prod_2ImThS2V8ymikfKpEZbaPg', label: 'MP3 License' };
    }
    if (t.includes('dance avec moi ce soir')) {
      return { url: 'https://www.creem.io/payment/prod_6BjcWdew3KBwICJGtzWvX2', label: 'MP3 License' };
    }
    if (t.includes('cite after dark') || t.includes('city after dark')) {
      return { url: 'https://www.creem.io/payment/prod_7VkJ59ZFYiDFofjKJwO6TU', label: 'WAV License' };
    }
    if (t.includes('where the dust meet the sky') && t.includes('instr')) {
      return { url: 'https://www.creem.io/payment/prod_5OApTB1CK76ONqYRhYwG46', label: 'Instrumental • WAV License' };
    }
    if (t.includes('where the dust meet the sky')) {
      return { url: 'https://www.creem.io/payment/prod_1I6bbhXAfo9KEf1rYHsVVE', label: 'WAV License' };
    }
    if (t.includes('back to the fire')) {
      return { url: 'https://www.creem.io/payment/prod_5eXITxgiNTnAtslE5PQwuF', label: 'WAV License' };
    }
    if ((t.includes('what the road took') || t.includes('what the rood took')) && (t.includes('instr') || t.includes('intrumental'))) {
      return { url: 'https://www.creem.io/payment/prod_1Z2Fl84BTDPO1cZ50klc3M', label: 'Instrumental • WAV License' };
    }
    if ((t.includes('what the road took') || t.includes('what the rood took')) && t.includes('acap')) {
      return { url: 'https://www.creem.io/payment/prod_6kyDOaTB0F815c2uD0OSBm', label: 'Acapella • WAV License' };
    }
    if (t.includes('what the road took') || t.includes('what the rood took')) {
      return { url: 'https://www.creem.io/payment/prod_KL0VR0dyEp9CO5PPzKiQq', label: 'WAV License' };
    }
    if (t.includes('where love leads') && t.includes('acap')) {
      return { url: 'https://www.creem.io/payment/prod_1baZvjiV7NTVuuoAPDFvpa', label: 'Acapella • WAV License' };
    }
    if (t.includes('where love leads') && t.includes('instr')) {
      return { url: 'https://www.creem.io/payment/prod_7bXEcxvNHMrhk820FPZzW0', label: 'Instrumental • WAV License' };
    }
    if (t.includes('where love leads')) {
      return { url: 'https://www.creem.io/payment/prod_QGL2gJJn76bGiJQYv8CWD', label: 'WAV License' };
    }
    if (t.includes('you turned my world around') && t.includes('acap')) {
      return { url: 'https://www.creem.io/payment/prod_12ZkQNdRlEyNR3CLGhTgmS', label: 'Acapella • WAV License' };
    }
    if (t.includes('you turned my world around') && (t.includes('instr') || t.includes('instru'))) {
      return { url: 'https://www.creem.io/payment/prod_2sSwQ2Ez1QJkiaZimD6fMl', label: 'Instrumental • WAV License' };
    }
    if (t.includes('you turned my world around')) {
      return { url: 'https://www.creem.io/payment/prod_uNqRGkNlaldl1Iln67dn2', label: 'WAV License' };
    }
  }

  if (track.creemUrl && track.creemUrl.startsWith('https://') && !isLeakedFallback) {
    return {
      url: track.creemUrl,
      label: track.creemLabel || 'Creem Store',
    };
  }

  return null;
}

export const CREEM_CONFIG = {
  products: {
    releasedMp3: { id: 'releasedMp3', licenseName: 'Released - MP3 License', price: 2.00, currency: '$', url: '', link: '', priceFormatted: '$2.00', description: 'Released - MP3 - Personal use & listening', buttonText: 'Buy MP3 - $2.00', status: 'RELEASED' },
    creatorPass: { id: 'creatorPass', licenseName: 'Creator Pass — Monthly', price: 9.99, currency: '$', url: 'https://www.creem.io/product/prod_5ArTiiXEcwZDQraxTXSO3H', link: 'https://www.creem.io/product/prod_5ArTiiXEcwZDQraxTXSO3H', priceFormatted: '$9.99 / mo', description: 'Get 1 new unreleased instrumental WAV track every month for TikTok, YouTube & Instagram. Cancel anytime.', buttonText: 'Subscribe - $9.99/mo', status: 'CREATOR PASS' },
    acapellaWav: { id: 'acapellaWav', licenseName: 'Acapella - WAV License', price: 5.00, currency: '$', url: '', link: '', priceFormatted: '$5.00', description: 'Vocals only (no instrumental) - WAV - Instant Delivery + License PDF', buttonText: 'Acapella - $5', status: 'UNRELEASED' },
    wavUnreleased: { id: 'wavUnreleased', licenseName: 'Unreleased - WAV License', price: 15.00, currency: '$', url: '', link: '', priceFormatted: '$15.00', description: 'Unreleased - WAV 24-bit - Complete unreleased song (1 release)', buttonText: 'Buy WAV - $15.00', status: 'UNRELEASED' },
    unreleasedWav: { id: 'wavUnreleased', licenseName: 'Unreleased - WAV License', price: 15.00, currency: '$', url: '', link: '', priceFormatted: '$15.00', description: 'Unreleased - WAV 24-bit - Complete unreleased song (1 release)', buttonText: 'Buy WAV - $15.00', status: 'UNRELEASED' },
    instrumentalWav: { id: 'instrumentalWav', licenseName: 'Instrumental - WAV License', price: 30.00, currency: '$', url: '', link: '', priceFormatted: '$30.00', description: 'Instrumental only (no vocals) - WAV - Instant Delivery + License PDF', buttonText: 'Instrumental - $30', status: 'UNRELEASED' },
    stemsMidiPack: { id: 'stemsMidiPack', licenseName: 'Stems + MIDI Pack - WAV + MIDI', price: 50.00, currency: '$', url: '', link: '', priceFormatted: '$50.00', description: '10 Stems + MIDI + Instrumental - WAV + MIDI - Instant Delivery + License PDF', buttonText: 'Stems + MIDI Pack - $50', status: 'UNRELEASED' },
    pack: { id: 'pack', licenseName: 'Unreleased - 10-Track Pack', price: 60.00, currency: '$', url: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', priceFormatted: '$60.00', description: 'How it works: We have pre-selected these 10 titles for you, because we cannot know your choices.\nDelivery: Instant download by Creem. You get your download link immediately after payment, no waiting, no manual email.', buttonText: 'Buy in Creem - $60.00', status: 'UNRELEASED' },
    unreleasedPack10: { id: 'pack', licenseName: 'Unreleased - 10-Track Pack', price: 60.00, currency: '$', url: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', priceFormatted: '$60.00', description: 'How it works: We have pre-selected these 10 titles for you, because we cannot know your choices.\nDelivery: Instant download by Creem. You get your download link immediately after payment, no waiting, no manual email.', buttonText: 'Buy in Creem - $60.00', status: 'UNRELEASED' },
    permanent: { id: 'permanent', licenseName: 'Lifetime License — UNLIMITED', price: 100.00, currency: '$', url: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', priceFormatted: '$100.00', description: 'LIFETIME LICENSE $100 - UNLIMITED - Unlimited streams, unlimited videos, unlimited live shows, unlimited commercial sync, unlimited radio. Track remains on sale on fallen75.com (for 24h store removal, see Exclusive $500).', buttonText: 'Buy in Creem - $100.00', status: 'LIFETIME' },
    permanentLicense: { id: 'permanent', licenseName: 'Lifetime License — UNLIMITED', price: 100.00, currency: '$', url: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', priceFormatted: '$100.00', description: 'LIFETIME LICENSE $100 - UNLIMITED - Unlimited streams, unlimited videos, unlimited live shows, unlimited commercial sync, unlimited radio. Track remains on sale on fallen75.com (for 24h store removal, see Exclusive $500).', buttonText: 'Buy in Creem - $100.00', status: 'LIFETIME' },
  },
  unreleasedWav: { link: '', price: 15.00, priceFormatted: '$15.00' },
  unreleasedPack10: { link: 'https://www.creem.io/payment/prod_7kcKZnJ8lwBorM0zHm5DLg', price: 60.00, priceFormatted: '$60.00' },
  permanentLicense: { link: 'https://www.creem.io/payment/prod_5u3cTuuduQTUfXCIjzVzsl', price: 100.00, priceFormatted: '$100.00' },
  checkoutNote: 'Each available beat links directly to its dedicated product page on Creem.',
  brandName: 'FALLEN75',
  siteDomain: 'fallen75.com',
};

export const CREEM_PRODUCTS_LIST = [
  CREEM_CONFIG.products.creatorPass,
  CREEM_CONFIG.products.wavUnreleased,
  CREEM_CONFIG.products.pack,
  CREEM_CONFIG.products.permanent,
];

const TYPO_BASE_KEY_MAP: Record<string, string> = {
  'what the rood took': 'what the road took',
  'evry little thing': 'every little thing',
  'tonight feel like forever': 'tonight feels like forever',
  'on guette l horizon': "on guette l'horizon",
};

const CANONICAL_DISPLAY_TITLES: Record<string, string> = {
  'what the road took': 'What the road took',
  'every little thing': 'Every little thing',
  'tonight feels like forever': 'Tonight feels like forever',
};

export function detectStemAndBaseTitle(
  rawTitle?: string,
  category?: string
): {
  baseKey: string;
  cleanTitle: string;
  stemType: 'chanson' | 'instrumental' | 'acapella';
  stemLabel: 'Song' | 'Instrumental' | 'Acapella';
} {
  const title = (rawTitle || '').trim();
  const low = normalizeTrackTitle(title);
  const cat = (category || '').toLowerCase().trim();

  let stemType: 'chanson' | 'instrumental' | 'acapella' = 'chanson';
  let stemLabel: 'Song' | 'Instrumental' | 'Acapella' = 'Song';

  if (
    /\b(acapella|acapulca|acapila|accapella|acapela)\b/i.test(low) ||
    cat === 'accapella' ||
    cat === 'acapella'
  ) {
    stemType = 'acapella';
    stemLabel = 'Acapella';
  } else if (
    /\b(instrumental|intrumental|instrumentale|instru)\b/i.test(low) ||
    cat === 'instrumentale' ||
    cat === 'instrumental'
  ) {
    stemType = 'instrumental';
    stemLabel = 'Instrumental';
  }

  let cleanTitle = title
    .replace(
      /\s*[\(\-\[]\s*(?:instrumental|intrumental|instrumentale|instru|acapella|acapulca|acapila|accapella|acapela|vocal)s?\s*[\)\]]?\s*$/i,
      ''
    )
    .replace(
      /\s+(?:instrumental|intrumental|instrumentale|acapella|acapulca|acapila|accapella|acapela)\s*$/i,
      ''
    )
    .replace(/[\s\-]+$/, '')
    .trim();

  if (!cleanTitle) {
    cleanTitle = title || 'Untitled Track';
  }

  const rawKey = normalizeTrackTitle(cleanTitle);
  const baseKey = TYPO_BASE_KEY_MAP[rawKey] || rawKey;
  if (CANONICAL_DISPLAY_TITLES[baseKey]) {
    cleanTitle = CANONICAL_DISPLAY_TITLES[baseKey];
  }

  return {
    baseKey,
    cleanTitle,
    stemType,
    stemLabel,
  };
}

export const CANONICAL_SONG_STEM_LINKS: Record<
  string,
  { chanson?: string; instrumental?: string; acapella?: string }
> = {
  'best part of my day': {
    chanson: 'https://www.creem.io/payment/prod_6yyQFVIsDhHAxG3OijMfCi',
    instrumental: 'https://www.creem.io/payment/prod_nF6NguEyJlRYGXNTjKEt5',
    acapella: 'https://www.creem.io/payment/prod_3BNCDLWnSNBj5w05Idhg82',
  },
  'beyond the city lights': {
    chanson: 'https://www.creem.io/payment/prod_5trCQL3divQ3ahOTd9HJQg',
    instrumental: 'https://www.creem.io/payment/prod_4lrwXmXupHeGwGxnBYPqCO',
    acapella: 'https://www.creem.io/payment/prod_4TAMDphiSTitox16F2IFWx',
  },
  'born for the ride': {
    chanson: 'https://www.creem.io/payment/prod_2ZIIEXB3kYRZmPDa21UZPw',
    instrumental: 'https://www.creem.io/payment/prod_tbiT9odo2V4ci4mdars8u',
    acapella: 'https://www.creem.io/product/prod_4W4qKIfMGMS0AsXrrQM8D7',
  },
  'chasing the horizon': {
    chanson: 'https://www.creem.io/payment/prod_32JNc7EYTnZJMFKHzAq3vp',
    instrumental: 'https://www.creem.io/payment/prod_45iMn8YvC2Cg9QPpahzv3n',
    acapella: 'https://www.creem.io/payment/prod_7bX3R3EEw8BZR46yupeu9o',
  },
  'dancing into your heart': {
    chanson: 'https://www.creem.io/payment/prod_4iSYrP97aT5OQqC3mRFcnw',
    instrumental: 'https://www.creem.io/payment/prod_6aFYPtt2YbdTimyCJEXuQk',
    acapella: 'https://www.creem.io/payment/prod_16eBgXCJDxQwawiPPKPn5K',
  },
  'dardih chawi': {
    instrumental: 'https://www.creem.io/payment/prod_1w6WLmM5GpzMmkKLBVtUl5',
  },
  'drive me home tonight': {
    chanson: 'https://www.creem.io/payment/prod_4TipesmgYFHYVCmquUiVUJ',
    instrumental: 'https://www.creem.io/payment/prod_3t9vQLgf4SayOQ9mXbI1tK',
    acapella: 'https://www.creem.io/payment/prod_1tqByFquue6bXAyd88Cwih',
  },
  'dust on my boots': {
    chanson: 'https://www.creem.io/payment/prod_5joTMF0LOgXTzrdHJ4ZWwa',
    instrumental: 'https://www.creem.io/payment/prod_6hE7XtzEoipG5cUd2z5OSy',
    acapella: 'https://www.creem.io/payment/prod_5oDaIQFm5Zd0UNzklQuv9l',
  },
  'electric hearts': {
    chanson: 'https://www.creem.io/payment/prod_6PzFnKh0leI4PQX7663lZq',
    instrumental: 'https://www.creem.io/payment/prod_3GaFMJZ46S9Kl3eHRaae5J',
    acapella: 'https://www.creem.io/product/prod_2n9jn17ucumUPpPyICKoB1',
  },
  'electric tonight': {
    chanson: 'https://www.creem.io/payment/prod_3rYv26WZqOyRMnEKdvCsVi',
    instrumental: 'https://www.creem.io/payment/prod_5gzo8WwEVnO8HlTlccDFd0',
  },
  'every little thing': {
    chanson: 'https://www.creem.io/payment/prod_BcDGlJLAXecaxjZSgYBTU',
    instrumental: 'https://www.creem.io/payment/prod_7JWelQPiyqqRriF7EYBQE3',
    acapella: 'https://www.creem.io/payment/prod_6dObHFVdXcO1gtJOua4LX8',
  },
  'fire in the night': {
    chanson: 'https://www.creem.io/payment/prod_7arEvjXPThXEnb605ilDHW',
    instrumental: 'https://www.creem.io/payment/prod_10wPthlw0zQWwMIkBzaVON',
    acapella: 'https://www.creem.io/payment/prod_2UZej2OxAvlSGZHfCa2Q5h',
  },
  'forever starts tonight': {
    chanson: 'https://www.creem.io/payment/prod_2p9gQyk2XEcQnoXxKse2mg',
    instrumental: 'https://www.creem.io/payment/prod_2OXQDpN6OFp58IYLHjmdYM',
    acapella: 'https://www.creem.io/payment/prod_2S4G7IJ6iBVlYl6DdU4hGU',
  },
  'golden skies': {
    chanson: 'https://www.creem.io/payment/prod_4FtzdqkqZILdgYgY6XPCSw',
    instrumental: 'https://www.creem.io/payment/prod_2uVMbTiOiTTJT0sPYataP8',
    acapella: 'https://www.creem.io/payment/prod_6eIOxmIyIxlT7UweUgwVKJ',
  },
  'i still feel you': {
    chanson: 'https://www.creem.io/payment/prod_7Yi9y06c8goVniu0SEkewo',
    instrumental: 'https://www.creem.io/payment/prod_46AMiUrvFAXSfja6ZCtk0m',
    acapella: 'https://www.creem.io/payment/prod_1qwqusX998OOKDi7uINqcd',
  },
  'into the wild': {
    chanson: 'https://www.creem.io/payment/prod_29jAlNTxGEFa8fU9a817gL',
    instrumental: 'https://www.creem.io/payment/prod_3B61QXlqYOJybLiXW5E0OZ',
    acapella: 'https://www.creem.io/product/prod_6De7QP0Btm9GBmukX459gm',
  },
  'lost in the lights': {
    chanson: 'https://www.creem.io/payment/prod_4Qa6g1VKKAhnLicBA2XGCe',
    instrumental: 'https://www.creem.io/payment/prod_269zohYamYmaYu8DMVbW85',
    acapella: 'https://www.creem.io/payment/prod_4IKWjdLjuvpnrVZRy0ZNJ0',
  },
  'love found us dancing': {
    chanson: 'https://www.creem.io/payment/prod_6xA2WsTIhhzGeV4FAdXrAL',
    instrumental: 'https://www.creem.io/payment/prod_5j3zd52GR4t99r7YGOOaGZ',
    acapella: 'https://www.creem.io/payment/prod_5Xd9XnW0eic8ITLkNu0Gj9',
  },
  'love looks good on us': {
    chanson: 'https://www.creem.io/payment/prod_2QDmBwChn0vXnYz2ztkxHr',
    instrumental: 'https://www.creem.io/payment/prod_X65MGwY4CpFhoLflsgxQN',
    acapella: 'https://www.creem.io/payment/prod_5RlaqkD68WiSbH9D8pbY9J',
  },
  'make our own sunshine': {
    chanson: 'https://www.creem.io/payment/prod_4j6DpSyPzzlOzRQSXbmXDG',
    instrumental: 'https://www.creem.io/payment/prod_mEGEmZGxenEH32DoU3T6C',
    acapella: 'https://www.creem.io/payment/prod_1hwKIKh9VTWzAbyhEOGCG1',
  },
  'monday feels like friday': {
    chanson: 'https://www.creem.io/payment/prod_3hRsNPo6WM5Mv8eTgsKm9h',
    instrumental: 'https://www.creem.io/payment/prod_Nfu7VZS4jSld0m16oQsmp',
    acapella: 'https://www.creem.io/payment/prod_DfAL2jOWPcC0D25iH2sAD',
  },
  'no sleep tonight': {
    chanson: 'https://www.creem.io/payment/prod_3LzXbD08HUgyiJEIXR5QLT',
    instrumental: 'https://www.creem.io/payment/prod_4wHv2qEWMJMShwy755PBbs',
    acapella: 'https://www.creem.io/payment/prod_3jTj29LFIJejjrq5RSrtZw',
  },
  "on guette l'horizon": {
    chanson: 'https://www.creem.io/product/prod_7dBfrzB73J7cz6ufj7609B',
    instrumental: 'https://www.creem.io/payment/prod_1js7Yk1dTDfWa5fq6pnrh',
    acapella: 'https://www.creem.io/payment/prod_4aaL8D0FDBYRnDBOWuOvdn',
  },
  'one more song': {
    chanson: 'https://www.creem.io/payment/prod_35Q7aIjGGww5fGLNnPIpRT',
    instrumental: 'https://www.creem.io/payment/prod_4Vu0ljV8Rm4LHmsmjDHz3h',
    acapella: 'https://www.creem.io/payment/prod_44DxyiLsv1xpyVoM1Ux0Tn',
  },
  'the world is still awake': {
    chanson: 'https://www.creem.io/payment/prod_7UPvFSeDS45rXAhDtHfBJt',
    instrumental: 'https://www.creem.io/payment/prod_4XjN7xEn2tf1Ztp858Jd0E',
    acapella: 'https://www.creem.io/payment/prod_6vHd9ioGAjIhB2XoqonYOc',
  },
  'tonight feels like forever': {
    chanson: 'https://www.creem.io/payment/prod_2B1SY3w1KerFM8XfP4eIu9',
    instrumental: 'https://www.creem.io/payment/prod_5ECxJc7PXPT3mzy1EIGZzU',
    acapella: 'https://www.creem.io/payment/prod_7UKFp1VPqPPYgYEeYB0PJU',
  },
  'tonight we run': {
    chanson: 'https://www.creem.io/product/prod_4r9lmFCXE0ZUKqTTXPicfV',
    instrumental: 'https://www.creem.io/payment/prod_7RFaRVS0dpjMPG1lsh8cgy',
    acapella: 'https://www.creem.io/product/prod_6LYWWdRtf7TK549asZ2IZh',
  },
  'under the city lights': {
    chanson: 'https://www.creem.io/payment/prod_h3VWaz1MSktrWWhm8KTKC',
    instrumental: 'https://www.creem.io/payment/prod_7h9PGl0ji9lcaW3XytcFQS',
    acapella: 'https://www.creem.io/payment/prod_6FkNgsvIgtkbAMuptXaZTV',
  },
  'under the same stars': {
    chanson: 'https://www.creem.io/payment/prod_1OQ7XK3nrQ4mZNjaI4Z7h7',
    instrumental: 'https://www.creem.io/payment/prod_1OdnOEbkpIzZCwGtrwebEL',
    acapella: 'https://www.creem.io/payment/prod_1w4oKFuh7K30zkGr5LH4dm',
  },
  'we own this night': {
    chanson: 'https://www.creem.io/payment/prod_3bqYoNNSwimGyr5TUww9cf',
    instrumental: 'https://www.creem.io/payment/prod_2tFrQ0LUW7xWaRQEU9zSZY',
    acapella: 'https://www.creem.io/payment/prod_442T1MYMaKQqJNgcH1Iyvu',
  },
  'what the road took': {
    chanson: 'https://www.creem.io/payment/prod_KL0VR0dyEp9CO5PPzKiQq',
    instrumental: 'https://www.creem.io/payment/prod_1Z2Fl84BTDPO1cZ50klc3M',
    acapella: 'https://www.creem.io/payment/prod_6kyDOaTB0F815c2uD0OSBm',
  },
  "when you're in my arms": {
    chanson: 'https://www.creem.io/payment/prod_aJe3TMScnER9HTpapmBTQ',
    instrumental: 'https://www.creem.io/payment/prod_5vJGWv4MSBRJLLKt2WaMal',
    acapella: 'https://www.creem.io/payment/prod_jnig85zmdYhw5QQ2mA0Qp',
  },
  'where love leads': {
    chanson: 'https://www.creem.io/payment/prod_QGL2gJJn76bGiJQYv8CWD',
    instrumental: 'https://www.creem.io/payment/prod_7bXEcxvNHMrhk820FPZzW0',
    acapella: 'https://www.creem.io/payment/prod_1baZvjiV7NTVuuoAPDFvpa',
  },
  'where the dust meet the sky': {
    chanson: 'https://www.creem.io/payment/prod_1I6bbhXAfo9KEf1rYHsVVE',
    instrumental: 'https://www.creem.io/payment/prod_5OApTB1CK76ONqYRhYwG46',
    acapella: 'https://www.creem.io/payment/prod_2J1fQ46AxqWzqrF3RZiVKn',
  },
  'you turned my world around': {
    chanson: 'https://www.creem.io/payment/prod_uNqRGkNlaldl1Iln67dn2',
    instrumental: 'https://www.creem.io/payment/prod_2sSwQ2Ez1QJkiaZimD6fMl',
    acapella: 'https://www.creem.io/payment/prod_12ZkQNdRlEyNR3CLGhTgmS',
  },
};

export const CANONICAL_STEMS_MIDI_LINKS: Record<string, string> = {
  "on guette l'horizon": 'https://www.creem.io/product/prod_3D45T3I1rx1EX5ESc4zIYO',
  "when you're in my arms": 'https://www.creem.io/payment/prod_5HC8j1xncKkCaueie6rBtE',
  'under the same stars': 'https://www.creem.io/payment/prod_7O2tvrqlMZZN7pSI9K38FF',
  'i still feel you': 'https://www.creem.io/payment/prod_2c8M0AdOAPZ1TUFwnMgVDo',
  'forever starts tonight': 'https://www.creem.io/payment/prod_2pO6yTDxj1KOezVEcdg5Lz',
};

export const DEFAULT_HOW_TO_BUY_TEXT = `HOW TO BUY
1. Choose a song below.
2. Choose : Full Song $15, Instrumental $30, Acapella $5, or STEMS + MIDI $50 when available.
3. Click Buy, you go to Creem, you pay, you get WAV + PDF License instantly.
4. You can post on YouTube / TikTok / Insta — UNLIMITED Streams, Videos, Live, Sync & Radio • WAV 24-bit.`;

export function upgradeHowToBuyText(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return DEFAULT_HOW_TO_BUY_TEXT;
  if (
    trimmed.includes('You can post on YouTube / TikTok / Insta.') &&
    !trimmed.includes('UNLIMITED Streams')
  ) {
    return trimmed.replace(
      'You can post on YouTube / TikTok / Insta.',
      'You can post on YouTube / TikTok / Insta — UNLIMITED Streams, Videos, Live, Sync & Radio • WAV 24-bit.'
    );
  }
  return trimmed;
}

export const DEFAULT_CREEM_STORE_URL = 'https://creem.io/stores/fallen75';

/**
 * Ensures the "SEE FULL STORE ON CREEM" button always uses the real public storefront URL
 * and automatically upgrades any legacy broken /store/fallen75 or /dashboard URLs.
 */
export function resolveCreemStoreUrl(raw?: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed || !trimmed.startsWith('https://')) {
    return DEFAULT_CREEM_STORE_URL;
  }
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('/dashboard') ||
    lower === 'https://www.creem.io/store/fallen75' ||
    lower === 'https://creem.io/store/fallen75' ||
    lower === 'https://www.creem.io/store/fallen75/' ||
    lower === 'https://creem.io/store/fallen75/'
  ) {
    return DEFAULT_CREEM_STORE_URL;
  }
  return trimmed;
}

/**
 * Strictly HTTP-verified R2 30s MP3 preview URLs for Instrumental (50/50) & Acapella (47/47) stems.
 * Never invent fake URLs, never reuse Full Song MP3s as stem previews, never point to WAV files.
 */
export const CANONICAL_STEM_PREVIEW_URLS: Record<
  string,
  { instrumental?: string; acapella?: string }
> = {
  "on guette l'horizon": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/On%20guette%20l'horizon(Acapella).mp3"
  },
  "dust on my boots": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dust%20on%20my%20boots(Acapella).mp3"
  },
  "when you're in my arms": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20you're%20in%20my%20arms%20(Acapella).mp3"
  },
  "under the same stars": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20same%20stars%20(Acapella).mp3"
  },
  "i still feel you": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/I%20still%20feel%20you%20(Acapella).mp3"
  },
  "forever starts tonight": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Forever%20starts%20tonight%20(Acapella).mp3"
  },
  "where the road ends": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20road%20ends(Acapella).mp3"
  },
  "where the dust meet the sky": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Where%20the%20dust%20meet%20the%20sky%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20the%20dust%20meet%20the%20sky(Acapella).mp3"
  },
  "when the lights go down": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/When%20the%20lights%20go%20down(Acapella).mp3"
  },
  "velvet signals": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Velvet%20signals%20(Acapella).mp3"
  },
  "tonight we run": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Tonight%20we%20run%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20we%20run%20(Acapella).mp3"
  },
  "the world is still awake": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/The%20world%20is%20still%20awake%20(%20acapulca).mp3"
  },
  "the last man standing": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/The%20last%20man%20standing(Acapella).mp3"
  },
  "somewhere we belong": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Somewhere%20we%20belong(Acapella).mp3"
  },
  "runaway lights": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Runaway%20light(Acapella).mp3"
  },
  "run until the morning": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Run%20until%20the%20morning%20(Acapella).mp3"
  },
  "nothing can stop us": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Nothing%20can%20stop%20us%20(Acapella.mp3"
  },
  "no way back": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/No%20way%20back(Acapella).mp3"
  },
  "no sleep tonight": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/No%20sleep%20tonight%20(%20acapulca).mp3"
  },
  "lost in the lights": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20lights%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Lost%20in%20the%20night%20(%20acapulca).mp3"
  },
  "into the wild": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Into%20the%20wild%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Into%20the%20wild(Acapella).mp3"
  },
  "golden skies": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Golden%20skies%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Golden%20skies(Acapella).mp3"
  },
  "fire in the night": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Fire%20in%20the%20night(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Fire%20in%20the%20night(Acapella).mp3"
  },
  "electric tonight": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20tonight%20(instrumental).mp3"
  },
  "electric hearts": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Electric%20hearts(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Electric%20hearts(Acapella).mp3"
  },
  "city after dark": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/City%20after%20dark%20(Acapella).mp3"
  },
  "chasing the horizon": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Chasing%20the%20horizon%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Chasing%20the%20horizon%20(Acapella).mp3"
  },
  "born for the ride": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Born%20for%20the%20ride%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Born%20for%20the%20ride%20(Acapella).mp3"
  },
  "beyond the city lights": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Beyond%20the%20city%20lights%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Beyond%20the%20city%20lights(Acapella).mp3"
  },
  "ashes on the highway": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Ashes%20on%20the%20highway%20(Acapella).mp3"
  },
  "after the storm": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20storm(Acapella).mp3"
  },
  "after the last dance": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/After%20the%20last%20dance(Acapella).mp3"
  },
  "love looks good on us": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20looks%20good%20on%20us(%20acapila).mp3"
  },
  "best part of my day": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Best%20part%20of%20my%20day(%20acapila).mp3"
  },
  "dancing into your heart": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Dancing%20into%20your%20heart%20(acapila).mp3"
  },
  "drive me home tonight": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Drive%20me%20home%20tonight(%20acapila).mp3"
  },
  "every little thing": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Every%20little%20thing%20(%20acapila).mp3"
  },
  "love found us dancing": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Love%20found%20us%20dancing(%20acapila).mp3"
  },
  "make our own sunshine": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Make%20our%20own%20sunshine%20(%20acapila).mp3"
  },
  "monday feels like friday": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Monday%20feels%20like%20friday(%20acapila).mp3"
  },
  "one more song": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/One%20more%20song%20(%20acapila).mp3"
  },
  "tonight feels like forever": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Tonight%20feels%20like%20forever(%20acapila).mp3"
  },
  "under the city lights": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Under%20the%20city%20lights%20(%20acapila).mp3"
  },
  "we own this night": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/We%20own%20this%20night(%20acapila).mp3"
  },
  "where love leads": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Where%20love%20leads%20(acapila).mp3"
  },
  "you turned my world around": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(%20instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/You%20turned%20my%20world%20around%20(acapila).mp3"
  },
  "what the road took": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20road%20took(intrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/What%20the%20rood%20took(Acapela).mp3"
  },
  "dardih chawi": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/mp3/Dardih%20chawi%20Instrumental.mp3"
  },
  "back to the fire": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(instrumental).mp3",
    "acapella": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/Back%20to%20the%20fire%20(Acapella).mp3"
  },
  "instrumental": {
    "instrumental": "https://pub-32ecd1e71ab848fdacff0b89e5c8bb4e.r2.dev/instrumental.mp3"
  }
};

export function sanitizeStemMp3PreviewUrl(
  rawUrl?: string,
  fullSongAudioUrl?: string,
  stemType?: 'instrumental' | 'acapella'
): string | undefined {
  const u = (rawUrl || '').trim();
  if (!u || u.startsWith('blob:')) return undefined;
  // Never allow WAV files as previews (must be 30s MP3)
  if (/\.wav(\?.*)?$/i.test(u) || u.includes('/wav/')) return undefined;
  const isAllowedOrigin =
    u.startsWith('https://') ||
    u.startsWith('http://') ||
    u.startsWith('/api/media/') ||
    u.startsWith('/uploads/');
  if (!isAllowedOrigin) return undefined;

  const full = (fullSongAudioUrl || '').trim();
  if (full && u === full) {
    // Only allow equality with fullSongAudioUrl if the filename itself explicitly is an instrumental MP3
    // (e.g. Dardih chawi Instrumental.mp3 or instrumental-only full preview)
    const lowerDecoded = (() => {
      try {
        return decodeURIComponent(u).toLowerCase();
      } catch {
        return u.toLowerCase();
      }
    })();
    if (
      stemType === 'instrumental' &&
      (lowerDecoded.includes('instrumental') || lowerDecoded.includes('intrumental'))
    ) {
      return u;
    }
    return undefined;
  }
  return u;
}

export function resolveTrackStemPreviewUrls(track: {
  title?: string;
  category?: string;
  audioPreviewUrl?: string;
  instrumentalPreviewUrl?: string;
  acapellaPreviewUrl?: string;
  stems?: Array<{ type?: string; audioPreviewUrl?: string }>;
  adminModified?: boolean;
}): { instrumental?: string; acapella?: string } {
  const { baseKey } = detectStemAndBaseTitle(track.title, track.category);
  const canonical = CANONICAL_STEM_PREVIEW_URLS[baseKey] || {};
  const fullUrl = (track.audioPreviewUrl || '').trim();

  // Prefer explicit non-empty admin field, then stem entry, then verified canonical R2 URL
  const fromInstrStem = Array.isArray(track.stems)
    ? track.stems.find((s) => s?.type === 'instrumental')?.audioPreviewUrl
    : undefined;
  const instrumental =
    sanitizeStemMp3PreviewUrl(track.instrumentalPreviewUrl, fullUrl, 'instrumental') ||
    sanitizeStemMp3PreviewUrl(fromInstrStem, fullUrl, 'instrumental') ||
    sanitizeStemMp3PreviewUrl(canonical.instrumental, fullUrl, 'instrumental');

  const fromAcapStem = Array.isArray(track.stems)
    ? track.stems.find((s) => s?.type === 'acapella')?.audioPreviewUrl
    : undefined;
  const acapella =
    sanitizeStemMp3PreviewUrl(track.acapellaPreviewUrl, fullUrl, 'acapella') ||
    sanitizeStemMp3PreviewUrl(fromAcapStem, fullUrl, 'acapella') ||
    sanitizeStemMp3PreviewUrl(canonical.acapella, fullUrl, 'acapella');

  return { instrumental, acapella };
}

export interface ResolvedTrackStemButton {
  type: 'chanson' | 'instrumental' | 'acapella';
  label: 'Song' | 'Instrumental' | 'Acapella';
  url: string;
  price: number;
  status: 'released' | 'unreleased';
  audioPreviewUrl?: string;
}

export function getTrackStemButtons(track: {
  id?: string;
  title?: string;
  status?: 'released' | 'unreleased' | string;
  category?: string;
  price?: number;
  audioPreviewUrl?: string;
  instrumentalPreviewUrl?: string;
  acapellaPreviewUrl?: string;
  creemUrl?: string;
  creemInstrumentalUrl?: string;
  creemAcapellaUrl?: string;
  creemLabel?: string;
  stems?: Array<{
    type: 'chanson' | 'instrumental' | 'acapella';
    label: 'Song' | 'Chanson' | 'Instrumental' | 'Acapella';
    url: string;
    price: number;
    status: 'released' | 'unreleased';
    audioPreviewUrl?: string;
  }>;
  adminModified?: boolean;
}): ResolvedTrackStemButton[] {
  const { baseKey, stemType } = detectStemAndBaseTitle(track.title, track.category);
  const isOnGuette = isOnGuetteLHorizonTitle(track.title) || baseKey === "on guette l'horizon";
  const canonicalStems = CANONICAL_SONG_STEM_LINKS[baseKey];
  const stemPreviews = resolveTrackStemPreviewUrls(track);
  const isUnreleased = (track.status || '').toLowerCase() === 'unreleased';
  const defaultPrice =
    typeof track.price === 'number' && !Number.isNaN(track.price) && track.price > 0
      ? track.price
      : isUnreleased
      ? CREEM_CONFIG.products.unreleasedWav.price
      : CREEM_CONFIG.products.releasedMp3.price;
  const defaultStatus: 'released' | 'unreleased' = isUnreleased ? 'unreleased' : 'released';

  const sanitizeStemUrl = (raw?: string): string => {
    const trimmed = (raw || '').trim();
    if (!trimmed || !trimmed.startsWith('https://')) return '';
    if (isLeakedCrossSongUrl(track.title, trimmed)) return '';
    return trimmed;
  };

  const stemPriceByType: Partial<Record<'chanson' | 'instrumental' | 'acapella', number>> = {};
  const stemStatusByType: Partial<
    Record<'chanson' | 'instrumental' | 'acapella', 'released' | 'unreleased'>
  > = {};
  const stemUrlFromArray: Partial<Record<'chanson' | 'instrumental' | 'acapella', string>> = {};

  if (Array.isArray(track.stems)) {
    for (const s of track.stems) {
      const cleanUrl = sanitizeStemUrl(s?.url);
      if (s && s.type && cleanUrl) {
        stemUrlFromArray[s.type] = cleanUrl;
        if (typeof s.price === 'number' && s.price > 0) {
          stemPriceByType[s.type] = s.price;
        }
        if (s.status === 'released' || s.status === 'unreleased') {
          stemStatusByType[s.type] = s.status;
        }
      }
    }
  }

  const primaryCreem = sanitizeStemUrl(getTrackCreemLink(track)?.url);
  const cleanTrackCreemUrl = sanitizeStemUrl(track.creemUrl);
  const cleanTrackInstrUrl = sanitizeStemUrl(track.creemInstrumentalUrl);
  const cleanTrackAcapUrl = sanitizeStemUrl(track.creemAcapellaUrl);

  // Resolve Chanson URL (never silently drop valid canonical/stem links on partial edits)
  let chansonUrl = '';
  if (isOnGuette) {
    chansonUrl =
      cleanTrackCreemUrl ||
      stemUrlFromArray.chanson ||
      ON_GUETTE_LHORIZON_STEM_LINKS.chanson;
  } else if (cleanTrackCreemUrl) {
    // Only skip if this is strictly an instrumental-only track whose creemUrl duplicates instrumentalUrl
    if (
      canonicalStems &&
      !canonicalStems.chanson &&
      stemType !== 'chanson' &&
      (!canonicalStems.instrumental || cleanTrackCreemUrl === canonicalStems.instrumental)
    ) {
      chansonUrl = '';
    } else {
      chansonUrl = cleanTrackCreemUrl;
    }
  } else if (stemUrlFromArray.chanson) {
    chansonUrl = stemUrlFromArray.chanson;
  } else if (canonicalStems?.chanson) {
    chansonUrl = canonicalStems.chanson;
  } else if (stemType === 'chanson' && primaryCreem) {
    chansonUrl = primaryCreem;
  }

  // Resolve Instrumental URL
  let instrumentalUrl = '';
  if (isOnGuette) {
    instrumentalUrl = cleanTrackInstrUrl || ON_GUETTE_LHORIZON_STEM_LINKS.instrumental;
  } else if (cleanTrackInstrUrl) {
    instrumentalUrl = cleanTrackInstrUrl;
  } else if (stemUrlFromArray.instrumental) {
    instrumentalUrl = stemUrlFromArray.instrumental;
  } else if (canonicalStems?.instrumental) {
    instrumentalUrl = canonicalStems.instrumental;
  } else if (stemType === 'instrumental' && primaryCreem && !chansonUrl) {
    instrumentalUrl = primaryCreem;
  }

  // Resolve Acapella URL
  let acapellaUrl = '';
  if (isOnGuette) {
    acapellaUrl = cleanTrackAcapUrl || ON_GUETTE_LHORIZON_STEM_LINKS.acapella;
  } else if (cleanTrackAcapUrl) {
    acapellaUrl = cleanTrackAcapUrl;
  } else if (stemUrlFromArray.acapella) {
    acapellaUrl = stemUrlFromArray.acapella;
  } else if (canonicalStems?.acapella) {
    acapellaUrl = canonicalStems.acapella;
  } else if (stemType === 'acapella' && primaryCreem && !chansonUrl) {
    acapellaUrl = primaryCreem;
  }

  // Enforce official 2026 per-stem pricing while upgrading any legacy stem values (1 / 2 / 2.45 / 15)
  const resolveInstrumentalPrice = (raw?: number): number => {
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return CREEM_CONFIG.products.instrumentalWav.price;
    if (n === 1 || n === 2 || n === 2.45 || n === 15) return CREEM_CONFIG.products.instrumentalWav.price;
    return n;
  };
  const resolveAcapellaPrice = (raw?: number): number => {
    const n = Number(raw);
    if (!Number.isFinite(n) || n <= 0) return CREEM_CONFIG.products.acapellaWav.price;
    if (n === 1 || n === 2 || n === 2.45 || n === 15) return CREEM_CONFIG.products.acapellaWav.price;
    return n;
  };
  const resolveChansonPrice = (): number => {
    const tPrice = Number(track.price);
    if (Number.isFinite(tPrice) && tPrice > 0) return tPrice;
    const sPrice = Number(stemPriceByType.chanson);
    if (Number.isFinite(sPrice) && sPrice > 0) return sPrice;
    return defaultPrice;
  };

  const buttons: ResolvedTrackStemButton[] = [];
  if (chansonUrl && chansonUrl.startsWith('https://')) {
    buttons.push({
      type: 'chanson',
      label: 'Song',
      url: chansonUrl,
      price: resolveChansonPrice(),
      status: stemStatusByType.chanson ?? defaultStatus,
      audioPreviewUrl: track.audioPreviewUrl,
    });
  }
  if (instrumentalUrl && instrumentalUrl.startsWith('https://')) {
    buttons.push({
      type: 'instrumental',
      label: 'Instrumental',
      url: instrumentalUrl,
      price: resolveInstrumentalPrice(stemPriceByType.instrumental),
      status: stemStatusByType.instrumental ?? defaultStatus,
      audioPreviewUrl: stemPreviews.instrumental,
    });
  }
  if (acapellaUrl && acapellaUrl.startsWith('https://')) {
    buttons.push({
      type: 'acapella',
      label: 'Acapella',
      url: acapellaUrl,
      price: resolveAcapellaPrice(stemPriceByType.acapella),
      status: stemStatusByType.acapella ?? defaultStatus,
      audioPreviewUrl: stemPreviews.acapella,
    });
  }

  return buttons;
}

export type StorefrontSectionId =
  | 'complete_with_stems'
  | 'songs'
  | 'with_acapella_instrumental'
  | 'released_2';

export interface StorefrontSectionMeta {
  id: StorefrontSectionId;
  title: string;
  subtitle: string;
  expandLabel: string;
  collapseLabel: string;
}

export const CATALOG_SECTIONS: StorefrontSectionMeta[] = [
  {
    id: 'complete_with_stems',
    title: 'COMPLETE WITH STEMS',
    subtitle: 'Full Song + Instrumental + Acapella + STEMS + MIDI',
    expandLabel: 'Explore - See All Songs with STEMS',
    collapseLabel: 'Show Less',
  },
  {
    id: 'songs',
    title: 'SONGS',
    subtitle: 'Full Song WAV ($15)',
    expandLabel: 'Show More',
    collapseLabel: 'Show Less',
  },
  {
    id: 'with_acapella_instrumental',
    title: 'WITH ACAPELLA + INSTRUMENTAL',
    subtitle: 'Full Song + Instrumental + Acapella',
    expandLabel: 'Show More',
    collapseLabel: 'Show Less',
  },
  {
    id: 'released_2',
    title: 'RELEASED $2',
    subtitle: 'Released MP3 ($2)',
    expandLabel: 'Show More',
    collapseLabel: 'Show Less',
  },
];

export const VALID_CATALOG_SECTIONS: StorefrontSectionId[] = [
  'complete_with_stems',
  'songs',
  'with_acapella_instrumental',
  'released_2',
];

export function sanitizeCatalogSection(raw?: unknown): StorefrontSectionId | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim() as StorefrontSectionId;
  return VALID_CATALOG_SECTIONS.includes(trimmed) ? trimmed : undefined;
}

/**
 * Classifies every song into strictly ONE of the 4 storefront sections (never duplicated):
 * - Manual override set in Edition (`track.catalogSection`) always wins.
 * - Otherwise:
 *   1. Has a STEMS + MIDI Creem link -> 'complete_with_stems'
 *   2. Released ($2) -> 'released_2'
 *   3. Has Instrumental or Acapella (no STEMS) -> 'with_acapella_instrumental'
 *   4. Song only -> 'songs'
 */
export function resolveTrackSection(track: {
  id?: string;
  title?: string;
  status?: string;
  category?: string;
  price?: number;
  catalogSection?: string;
  creemUrl?: string;
  creemInstrumentalUrl?: string;
  creemAcapellaUrl?: string;
  creemStemsMidiUrl?: string;
  stems?: Array<{ type: 'chanson' | 'instrumental' | 'acapella'; label: any; url: string; price: number; status: any }>;
  adminModified?: boolean;
}): StorefrontSectionId {
  const manual = sanitizeCatalogSection(track.catalogSection);
  if (manual) return manual;

  const hasStemsMidi = Boolean(
    track.creemStemsMidiUrl && String(track.creemStemsMidiUrl).trim().startsWith('https://')
  );
  if (hasStemsMidi) return 'complete_with_stems';

  const isReleased = (track.status || '').toLowerCase() !== 'unreleased';
  if (isReleased) return 'released_2';

  const btns = getTrackStemButtons(track);
  const hasInst = btns.some((b) => b.type === 'instrumental');
  const hasAcap = btns.some((b) => b.type === 'acapella');
  if (hasInst || hasAcap) return 'with_acapella_instrumental';

  return 'songs';
}



