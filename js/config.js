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
 * `priceLabel`, when set, is shown instead of any price (fixed text).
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
            code: "xWxiEcckY9xOvUFy7UaUeDO8pHbLbP8M89WSIgHK94pQuhdGFGtGAZHmpRi77w7LJP60zs9w8w8",
            title: "Pain Intervention",
            audience: "Workshop",
            note: "Limited seats",
            price: 5000000
          },
          {
            code: "mWBfyxNFsThsmklxCvLRgAL2e9yJbiul30MPKNFHTLaBrgwArESpWo3YMYaHJ7vNDj2NzdVRcVV",
            title: "Cadaveric Workshop",
            audience: "Upper Extremity Flap",
            note: "Limited seats",
            price: 7000000
          },
          {
            code: "DjUoQLH1LAIL4vyZXDlz3OZypkQ5vjLzik3a68vGw2MjSps2JJV3Ru4tZPwBs0bah7ohJsNs542",
            title: "Cadaveric Workshop",
            audience: "Lower Extremity Flap",
            note: "Limited seats",
            price: 7000000
          }
        ]
      },
      {
        id: "symposium",
        name: "Symposium",
        tickets: [
          {
            // One ticket for every specialization (shared quota). The ticket
            // price is 0; the fee is a required add-on chosen by the
            // Specialization answer in the form, so the card shows a fixed
            // range instead of the API price. Update when the add-on prices
            // change in the dashboard.
            code: "hCq0lhXevcMNVfS0tQL9iXRADt0YLeqnUTAeHyBM1clb540slyOU9mKQTiY914Wjk7AJ7KZvA10",
            title: "Symposium",
            audience: "9\u201310 April 2027",
            note: "All specialties",
            priceLabel: "IDR 750,000 \u2013 2,500,000"
          }
        ]
      }
    ]
  };
})();
