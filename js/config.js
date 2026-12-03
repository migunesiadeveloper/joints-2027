/*
 * 2nd JOINTS 2027 – registration page config.
 *
 * PRICE, SALE PERIOD, SOLD OUT and ACTIVE come live from the Migunesia
 * dashboard via the API, per ticket code. Change those in the dashboard, not
 * here. This file only says WHICH tickets appear, in which group and order,
 * plus the card text.
 *
 * Card text: the ticket's "Deskripsi tiket" in the dashboard wins when filled;
 * `note` below is only the fallback.
 * `price` is only used when the API cannot be reached.
 *
 * Each "Register" button opens the embed for ONE ticket in a full-screen
 * window:
 *   {EMBED_BASE}?event={EVENT_CODE}&type=app_2&ticket={code}
 */
(function () {
  window.JOINTS_CONFIG = {
    EMBED_BASE: "https://embed.migunesia-ticket.com/",
    API_BASE: "https://api.migunesia-ticket.com/api/v1/",
    EVENT_CODE: "PbxPiP5GaYBV", // event 41

    // Countdown target (event day 1, 07:00 WIB).
    EVENT_START: "2027-04-09T07:00:00+07:00",

    groups: [
      {
        id: "workshop",
        name: "Workshop",
        tickets: [
          {
            code: "mWBfyxNFsThsmklxCvLRgAL2e9yJbiul30MPKNFHTLaBrgwArESpWo3YMYaHJ7vNDj2NzdVRcVV",
            title: "Cadaveric Workshop",
            audience: "Hands-on session",
            note: "Limited seats",
            price: 10000000
          }
        ]
      },
      {
        id: "symposium",
        name: "Symposium",
        tickets: [
          {
            code: "raRud24fjGjWO98bI19b6uj9y9fFgWucbR8pDYu5IKQDMHsm0gdFUnCHikRKlpYCou3N53aMVzs",
            title: "Symposium",
            audience: "Orthopaedic Surgeon",
            price: 2500000
          },
          {
            code: "uEhrUVrMUeVui3PxcHvhfWmIl9HZdiO1xKcDh7FvGuXwLRJbazG13tjCa8epyyqb7cKfeurjLSD",
            title: "Symposium",
            audience: "Other Specialist",
            price: 2500000
          },
          {
            code: "Tqp9j3W8ctqDHKkbu0tkNvtx9lkq5MOOqMiJNX9K7FWGAbQqZhpGm3PXy33UsAMqSaFrSfJEAXV",
            title: "Symposium",
            audience: "General Practitioner",
            price: 1500000
          },
          {
            code: "mIHIHynPW7RPEXreDDt0DXfbEIk17XpgWjRqsgHyY9gQCR1XmyMCklG9Sr05jm7llX0NcXykt9s",
            title: "Symposium",
            audience: "Resident of Indonesian Orthopaedic",
            price: 750000
          }
        ]
      }
    ]
  };
})();
