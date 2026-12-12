// Seed data — honestly labelled: opening + 4 contributions are seeded demo
// data written for the prototype, standing in for early stranger callers.
(function (root, factory) { if (typeof module === 'object') module.exports = factory(); else root.RELAY_SEED = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  return {
    title: 'The Relay — One Story, Whole Planet',
    bible: {
      characters: [
        { name: 'Mara', desc: 'Night-train conductor who found the phone', lastSeen: 'Chapter 1' },
        { name: 'The Caller', desc: 'Unknown voice who knew Mara\u2019s name', lastSeen: 'Chapter 1' }
      ],
      places: [{ name: 'The Night Train', desc: 'Crossing a border that is not on any map' }],
      threads: [
        { title: 'Whose phone is it?', status: 'open' },
        { title: 'The 3:17 message', status: 'open' }
      ],
      timeline: ['23:58 — Mara finds a ringing phone in an empty carriage']
    },
    chapters: [
      { n: 1, author: 'The Relay (opening)', place: '—', via: 'seed',
        text: 'The phone was ringing in an empty carriage. Mara, the night conductor, had checked every seat twice. No passengers. No luggage. Just a phone on seat 17, lit up, buzzing against the vinyl. The screen showed no number — only a time: 3:17. She answered. A voice, calm as still water, said: "Mara. Whatever you do, do not let the train stop at the next station." Then the line went dead, and outside the window, the countryside had stopped moving — but the train had not.' },
      { n: 2, author: 'Yuki', place: 'Kyoto, Japan', via: 'seed (simulated phone contribution)',
        text: 'Mara pressed her face to the glass. The fields were frozen mid-blur, a river hanging like a ribbon. Only the train moved, sliding through a world paused between seconds. In the corridor, every clock read 3:17. She walked the length of the train and found the driver\u2019s cab empty, the lever warm, a cup of tea still steaming. On the driver\u2019s seat lay a second phone. It began to ring.' },
      { n: 3, author: 'Diego', place: 'Valparaíso, Chile', via: 'seed (simulated phone contribution)',
        text: '"You picked up the first one," said the Caller. "Good. That means you are the conductor now — not of the train. Of the minute." Mara demanded to know where the passengers had gone. "They are in the minute too," the voice said. "3:17 lasts as long as someone is holding it open. Let go, and it closes on everyone inside. Including you."' },
      { n: 4, author: 'Amara', place: 'Accra, Ghana', via: 'seed (simulated phone contribution)',
        text: 'Mara looked at the emergency brake. One pull and the train would stop — at the next station, the one she was warned about. Instead she did the conductor\u2019s oldest trick: she walked the carriages calling out, the way she called out stations, and from seat after seat, faint as breath on glass, voices answered with their names. The passengers were still there. They were just slower than her. She was the only one moving at full speed.' },
      { n: 5, author: 'Lars', place: 'Bergen, Norway', via: 'seed (simulated phone contribution)',
        text: 'Then Mara understood the phones. Each ringing phone was a door held open by someone, somewhere, in another 3:17 — another train, another city, another conductor. The Caller was not warning her. The Caller was handing her the minute, the way it had been handed to them. Her phone lit up again. This time the screen showed a name she had not seen in eleven years: her brother\u2019s.' }
    ]
  };
});
