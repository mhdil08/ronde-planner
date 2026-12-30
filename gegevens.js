// De gegevens waarmee de app werkt, in het geheugen: de straten, de ronde,
// de geschiedenis en de invoer van de planning. Eén object, zodat elk
// bestand ze kan lezen en een nieuwe waarde kan geven.
// app.js vult ze bij de start met opslag.js. Dit bestand gebruikt zelf
// geen andere bestanden.
export const toestand = {
  straten: [],

  // De bewaarde rondes. Zie geschiedenis.js voor de vorm.
  geschiedenis: [],

  // null = geen ronde bezig. Zie ronde.js voor de vorm van een ronde.
  ronde: null,

  // Wat de gebruiker invult: { dagen, deadline, tempo }. Zie planning.js
  // voor de vorm van een dag.
  planningInvoer: null
};
