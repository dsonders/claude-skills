// Example panels file from the 2026-12-14 session (hand-made, internal, pay-type and imported lines).
// Column types: insp (dark start card), lanes (one chip per lane: [kind, text], kind = tech | ai | fix | none), cust (what the customer sees; `off` greys it), dms (Complaint / Cause / Correction box).
// Chip ids for arrows: `<panel id>-<column index>-<lane index>`; customer card: `-t` (title), `-b0`, `-b1`; dms: `-b0..2`. Arrow kinds: tech | ai | fix | show.
// MK(n) puts a numbered orange marker on a chip, for a question note beside the frame.
const RUN = 'run by hand on the live app, test store, 12/14';
const SAMPLE = 'sample text written to the proposed rule, not produced by the app';
const CC = 'CUSTOMER STATES GRINDING NOISE FROM FRONT WHEN BRAKING. CHECK AND ADVISE.';
const N1 = 'Road tested and heard the grinding. Front brake pads are worn down to 2 millimeters and both front rotors are scored. Recommend front brake pads and rotors.';
const CA1 = 'DURING OUR ROAD TEST, WE CONFIRMED THE GRINDING NOISE FROM THE FRONT WHEN BRAKING. UPON INSPECTION, WE FOUND THE FRONT BRAKE PADS ARE WORN DOWN TO 2 MILLIMETERS AND BOTH FRONT ROTORS ARE SCORED. WE RECOMMEND REPLACING THE FRONT BRAKE PADS AND ROTORS.';
const N2 = 'Replaced front brake pads and both front rotors. Road tested, no noise.';
const CA2 = CA1.replace('FROM THE FRONT WHEN BRAKING', 'YOU REPORTED WHEN BRAKING').replace('WE RECOMMEND REPLACING', 'WE RECOMMENDED REPLACING');
const CO = 'WE REPLACED THE FRONT BRAKE PADS AND BOTH FRONT ROTORS. WE THEN ROAD TESTED THE VEHICLE, AND THE NOISE IS GONE.';
const MK = (n) => `<span style="display:inline-flex;width:30px;height:30px;border-radius:50%;background:#ea580c;color:#fff;font:800 18px Inter,sans-serif;align-items:center;justify-content:center;margin-right:8px;vertical-align:middle;font-style:normal">${n}</span>`;
const GREY = '<span style="color:#94a3b8;font-style:italic">nothing says what was done</span>';
const cp = { type: 'insp', head: 'Pencil → Add new line', name: 'Blank line', colour: 'none', chips: ['Pay type: Customer pay'] };
const int = { type: 'insp', head: 'Pencil → Add new line', name: 'Blank line', colour: 'none', chips: ['Pay type: Internal'] };
const imp = { type: 'insp', head: 'Scanned RO or DealerBuilt', name: 'Imported line', colour: 'none', chips: ['Pay type: Customer pay'] };
const off = { type: 'cust', head: 'Customer', off: 'Internal line. It is not on the customer’s page.' };
const ok = { type: 'lanes', head: 'Store approves the line', by: 'tech', sub: 'advisor · Mark complete appears after this' };
const L6 = ['Name', 'Complaint', 'Story notes', 'Cause', 'Correction', 'Customer text'];
const LG = 'CUSTOMER STATES POWER LIFTGATE WILL NOT CLOSE ALL THE WAY.';
const LN = 'Verified concern, liftgate stops and reverses. Left power strut motor binding. Replaced left power strut, recalibrated, operates normal.';
const LCA = 'WE CONFIRMED THE CONCERN: THE POWER LIFTGATE STOPS AND REVERSES INSTEAD OF CLOSING ALL THE WAY. WE FOUND THE LEFT POWER STRUT MOTOR WAS BINDING.';
const LCO = 'WE REPLACED THE LEFT POWER STRUT AND RECALIBRATED THE SYSTEM. THE LIFTGATE NOW OPERATES NORMALLY.';
const WCA = 'VERIFIED CONCERN. LIFTGATE STOPS AND REVERSES DURING CLOSING. INSPECTED THE POWER LIFTGATE SYSTEM AND FOUND THE LEFT POWER STRUT MOTOR BINDING.';
const WCO = 'REMOVED AND REPLACED THE LEFT POWER STRUT. RECALIBRATED THE POWER LIFTGATE SYSTEM USING DIAGNOSTIC SCAN TOOL. VERIFIED PROPER OPERATION, LIFTGATE OPERATES NORMALLY.';
const WCT = 'The liftgate was stopping and reversing because the left power strut motor was binding. We replaced the left power strut and recalibrated the system. The liftgate now operates normally.';
const ERT = 'ERT: ETHOS TIRE ROTATION CUSTOMER REQUEST TIRE ROTATION';
const IMPSRC = ' · job text from a real Kia Kinston scanned RO · the line was made with that text through the app’s own add-line request, not by scanning paper';
export const P = [
 { id: 'a', n: 'C1', wide: 3500, title: 'Today · hand-made · the customer reports a symptom, the tech finds the cause · customer pay', src: RUN,
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', CC]]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'brakes']]} },
     { type: 'lanes', head: 'Dictates what he found', by: 'tech', l: {2: [['tech', N1]]} },
     { type: 'lanes', head: 'Write Story', by: 'tech', l: {3: [['ai', CA1]], 4: [['none', 'not written yet']]} },
     { type: 'cust', head: 'Customer · estimate', title: 'brakes', body: [CA1] },
     { type: 'lanes', head: 'Second note, then Mark complete', by: 'tech', sub: 'after approval', l: {2: [['tech', N2]], 4: [['none', 'nothing written · the line shows “Story not complete · Write it” and “New notes added. Update story”']]} },
     { type: 'lanes', head: 'Update Story', by: 'tech', sub: 'one more tap', l: {3: [['ai', CA2]], 4: [['ai', CO]]} },
     { type: 'cust', head: 'Customer · final report', title: 'brakes', body: [CA2, CO] } ],
   arrows: [['a-1-1', 'a-2-0', 'ai'], ['a-3-2', 'a-4-3', 'ai'], ['a-2-0', 'a-5-t', 'show'], ['a-4-3', 'a-5-b0', 'show'], ['a-6-2', 'a-7-3', 'ai'], ['a-6-2', 'a-7-4', 'ai'], ['a-7-3', 'a-8-b0', 'show'], ['a-7-4', 'a-8-b1', 'show'], ['a-2-0', 'a-8-t', 'show']] },
 { id: 'b', n: 'C1', wide: 3500, title: 'Proposed · hand-made · the customer reports a symptom, the tech finds the cause · customer pay', src: 'Complaint, notes and Cause are from the run; the Correction is sample text · the one hand-made case where Cause is filled',
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', CC]]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'brakes']]} },
     { type: 'lanes', head: 'Dictates what he found', by: 'tech', l: {2: [['tech', N1]]} },
     { type: 'lanes', head: 'Write Story', by: 'tech', l: {3: [['ai', CA1]]} },
     { type: 'cust', head: 'Customer · estimate', title: 'brakes', body: [CA1] },
     { type: 'lanes', head: 'Second note, then Mark complete', by: 'tech', sub: 'after approval · no extra tap', l: {2: [['tech', N2]], 4: [['ai', CO]]} },
     { type: 'cust', head: 'Customer · final report', title: 'brakes', body: [CA1, CO] },
     { type: 'dms', body: [CC, CA1, CO] } ],
   arrows: [['b-1-1', 'b-2-0', 'ai'], ['b-3-2', 'b-4-3', 'ai'], ['b-2-0', 'b-5-t', 'show'], ['b-4-3', 'b-5-b0', 'show'], ['b-6-2', 'b-6-4', 'ai'], ['b-6-4', 'b-7-b1', 'show'], ['b-6-4', 'b-8-b2', 'tech'], ['b-4-3', 'b-7-b0', 'show'], ['b-2-0', 'b-7-t', 'show'], ['b-1-1', 'b-8-b0', 'tech'], ['b-4-3', 'b-8-b1', 'tech']] },
 { id: 'c', n: 'I1', wide: 2592, title: 'Today · hand-made · internal · the job typed as the Complaint', src: RUN,
   cols: [ int, { type: 'lanes', head: 'Types the Complaint', by: 'tech', l: {1: [['tech', 'REPLACE FRONT BRAKE PADS AND ROTORS']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'brakes']]} }, off, ok,
     { type: 'lanes', head: 'Mark complete', by: 'tech', l: {3: [['none', 'nothing written']], 4: [['none', 'nothing written · no “Story not complete” row']]} } ],
   arrows: [['c-1-1', 'c-2-0', 'ai']] },
 { id: 'd', n: 'I1', wide: 2900, title: 'Proposed · hand-made · internal · the job typed as the Complaint', src: SAMPLE,
   cols: [ int, { type: 'lanes', head: 'Types the Complaint', by: 'tech', l: {1: [['tech', 'REPLACE FRONT BRAKE PADS AND ROTORS']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'brakes']]} }, off, ok,
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'no extra tap', l: {3: [['none', 'stays empty']], 4: [['ai', 'REPLACED FRONT BRAKE PADS AND ROTORS.']]} },
     { type: 'dms', body: ['REPLACE FRONT BRAKE PADS AND ROTORS', null, 'REPLACED FRONT BRAKE PADS AND ROTORS.'] } ],
   arrows: [['d-1-1', 'd-2-0', 'ai'], ['d-1-1', 'd-5-4', 'ai'], ['d-5-4', 'd-6-b2', 'tech'], ['d-1-1', 'd-6-b0', 'tech']] },
 { id: 'e', n: 'I2', wide: 2900, title: 'Today · hand-made · internal · one dictated note, no Complaint', src: RUN,
   cols: [ int, { type: 'lanes', head: 'Dictates a story note', by: 'tech', l: {2: [['tech', 'Both front tires are at 3/32. Replaced both front tires and balanced them.']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'tires']], 1: [['none', 'stays empty']]} }, off, ok,
     { type: 'lanes', head: 'Write Story', by: 'tech', l: {3: [['ai', 'BOTH FRONT TIRES WORN TO 3/32 TREAD DEPTH.']], 4: [['ai', 'REPLACED BOTH FRONT TIRES. BALANCED BOTH FRONT WHEEL AND TIRE ASSEMBLIES.']]} },
     { type: 'lanes', head: 'Mark complete', by: 'tech', l: {4: [['none', 'nothing more written · the story is there']]} } ],
   arrows: [['e-1-2', 'e-2-0', 'ai'], ['e-1-2', 'e-5-3', 'ai'], ['e-1-2', 'e-5-4', 'ai']] },
 { id: 'f', n: 'I2', wide: 2900, title: 'Proposed · hand-made · internal · one dictated note, no Complaint', src: SAMPLE,
   cols: [ int, { type: 'lanes', head: 'Dictates a story note', by: 'tech', l: {2: [['tech', 'Both front tires are at 3/32. Replaced both front tires and balanced them.']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'tires']], 1: [['ai', 'BOTH FRONT TIRES AT 3/32.']]} }, off, ok,
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'no extra tap', l: {3: [['none', 'stays empty']], 4: [['ai', 'REPLACED BOTH FRONT TIRES AND BALANCED THEM.']]} },
     { type: 'dms', body: ['BOTH FRONT TIRES AT 3/32.', null, 'REPLACED BOTH FRONT TIRES AND BALANCED THEM.'] } ],
   arrows: [['f-1-2', 'f-2-0', 'ai'], ['f-1-2', 'f-2-1', 'ai'], ['f-1-2', 'f-5-4', 'ai'], ['f-2-1', 'f-6-b0', 'tech'], ['f-5-4', 'f-6-b2', 'tech']] },
 { id: 'g', n: 'I3', wide: 2592, title: 'Today · hand-made · internal · the finding typed as Complaint, the fix typed as Cause', src: RUN + ' · the pattern is McGrath’s, the text is made up',
   cols: [ int, { type: 'lanes', head: 'Types Complaint and Cause', by: 'tech', l: {1: [['tech', 'RIGHT REAR DOOR HANDLE BROKEN']], 3: [['tech', 'REPLACED RIGHT REAR OUTER DOOR HANDLE']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'door handle']]} }, off, ok,
     { type: 'lanes', head: 'Mark complete', by: 'tech', l: {4: [['none', 'nothing written · no “Story not complete” row']]} } ],
   arrows: [['g-1-1', 'g-2-0', 'ai']] },
 { id: 'h', n: 'I3', wide: 2900, title: 'Proposed · hand-made · internal · the finding typed as Complaint, the fix typed as Cause', src: SAMPLE + ' · his typed Cause stays where he typed it · Correction written from the part on the line, so it repeats the Cause',
   cols: [ int, { type: 'lanes', head: 'Types Complaint and Cause', by: 'tech', l: {1: [['tech', 'RIGHT REAR DOOR HANDLE BROKEN']], 3: [['tech', 'REPLACED RIGHT REAR OUTER DOOR HANDLE']]} }, { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'door handle']]} }, off, ok,
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'no extra tap', l: {4: [['ai', 'REPLACED THE RIGHT REAR OUTER DOOR HANDLE.']]} },
     { type: 'dms', body: ['RIGHT REAR DOOR HANDLE BROKEN', 'REPLACED RIGHT REAR OUTER DOOR HANDLE', 'REPLACED THE RIGHT REAR OUTER DOOR HANDLE.'] } ],
   arrows: [['g-1-1', 'g-2-0', 'ai']].map(([a, b, k]) => [a.replace('g-', 'h-'), b.replace('g-', 'h-'), k]).concat([['h-5-4', 'h-6-b2', 'tech'], ['h-1-1', 'h-6-b0', 'tech'], ['h-1-3', 'h-6-b1', 'tech']]) },
 { id: 'j', n: 'P1', wide: 3500, lanes: L6, title: 'Today · pay type switched to warranty after the story is written', src: RUN + ' · “using diagnostic scan tool” is in the app’s text and not in the tech’s note',
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', LG]]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'Power Liftgate']]} },
     { type: 'lanes', head: 'Dictates a story note', by: 'tech', l: {2: [['tech', LN]]} },
     { type: 'lanes', head: 'Write Story', by: 'tech', l: {0: [['ai', MK(4) + 'liftgate']], 3: [['ai', LCA]], 4: [['ai', LCO]]} },
     { type: 'cust', head: 'Customer · page as customer pay', title: 'liftgate', body: [LCA] },
     { type: 'lanes', head: 'Switches pay type to Warranty', by: 'tech', sub: 'advisor · rewritten in seconds, no tap', l: {3: [['ai', WCA]], 4: [['ai', MK(5) + WCO]], 5: [['ai', WCT]]} },
     { type: 'cust', head: 'Customer · page as warranty', title: 'liftgate', body: [WCT] } ],
   arrows: [['j-1-1', 'j-2-0', 'ai'], ['j-3-2', 'j-4-3', 'ai'], ['j-3-2', 'j-4-4', 'ai'], ['j-4-0', 'j-5-t', 'show'], ['j-4-3', 'j-5-b0', 'show'], ['j-3-2', 'j-6-3', 'ai'], ['j-3-2', 'j-6-4', 'ai'], ['j-6-4', 'j-6-5', 'ai'], ['j-6-5', 'j-7-b0', 'show'], ['j-4-0', 'j-7-t', 'show']] },
 { id: 'k', n: 'P2', wide: 2592, lanes: L6, title: 'Today · pay type switched to warranty on a line that has only a Complaint', src: RUN,
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', 'Replace wiper blades']]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'wipers']]} },
     { type: 'lanes', head: 'Switches pay type to Warranty', by: 'tech', sub: 'advisor', l: {3: [['none', 'nothing written']], 4: [['none', 'nothing written · Write Story and Guide me are offered']], 5: [['none', 'nothing written']]} },
     { type: 'cust', head: 'Customer · page as warranty', title: 'wipers', body: ['Replace wiper blades'] } ],
   arrows: [['k-1-1', 'k-2-0', 'ai'], ['k-2-0', 'k-4-t', 'show'], ['k-1-1', 'k-4-b0', 'show']] },
 { id: 'l', n: 'P2', wide: 3500, lanes: L6, title: 'Proposed · pay type switched to warranty on a line whose Cause was left empty', src: SAMPLE + ' · ruled 12/14: a finished warranty line with no Cause shows “Story not complete · Write it”; other warranty lines stay as today',
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', 'Replace wiper blades']]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'wipers']]} },
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'after approval · no extra tap', l: {3: [['none', 'stays empty']], 4: [['ai', 'WE REPLACED THE WIPER BLADES.']]} },
     { type: 'lanes', head: 'Switches pay type to Warranty', by: 'tech', sub: 'advisor', l: {3: [['none', 'still empty · the line shows “Story not complete · Write it”']], 5: [['none', 'not written yet']]} },
     { type: 'cust', head: 'Customer · page as warranty, now', title: 'wipers', body: ['Replace wiper blades'] },
     { type: 'lanes', head: 'Dictates a note, taps Write Story', by: 'tech', l: {2: [['tech', 'Both front wiper blades torn and streaking. Replaced both front wiper blades.']], 3: [['ai', 'INSPECTED THE WIPER BLADES AND FOUND BOTH FRONT BLADES TORN AND STREAKING.']], 4: [['ai', 'REPLACED BOTH FRONT WIPER BLADES.']], 5: [['ai', 'Both front wiper blades were torn and streaking. We replaced them.']]} },
     { type: 'cust', head: 'Customer · page after the story', title: 'wipers', body: ['Both front wiper blades were torn and streaking. We replaced them.'] },
     { type: 'dms', body: ['Replace wiper blades', 'INSPECTED THE WIPER BLADES AND FOUND BOTH FRONT BLADES TORN AND STREAKING.', 'REPLACED BOTH FRONT WIPER BLADES.'] } ],
   arrows: [['l-1-1', 'l-2-0', 'ai'], ['l-1-1', 'l-3-4', 'ai'], ['l-2-0', 'l-5-t', 'show'], ['l-1-1', 'l-5-b0', 'show'], ['l-6-2', 'l-6-3', 'ai'], ['l-6-5', 'l-7-b0', 'show'], ['l-2-0', 'l-7-t', 'show'], ['l-1-1', 'l-8-b0', 'tech'], ['l-6-3', 'l-8-b1', 'tech'], ['l-6-4', 'l-8-b2', 'tech']] },
 { id: 'm', n: 'D1', wide: 2592, title: 'Today · imported line · the job text asks for a job · customer pay', src: RUN + IMPSRC,
   cols: [ imp,
     { type: 'lanes', head: 'Arrives with the RO', l: {0: [['ai', 'tire rotation']], 1: [['tech', ERT]]} },
     { type: 'cust', head: 'Customer · estimate', title: 'tire rotation', body: [ERT] },
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'after approval · no extra tap', l: {2: [['fix', 'Done as requested: tire rotation.']], 3: [['ai', 'YOU ASKED US TO ROTATE THE TIRES.']], 4: [['ai', 'WE ROTATED THE TIRES.']]} },
     { type: 'cust', head: 'Customer · final report', title: 'tire rotation', body: ['YOU ASKED US TO ROTATE THE TIRES.', 'WE ROTATED THE TIRES.'] } ],
   arrows: [['m-1-0', 'm-2-t', 'show'], ['m-1-1', 'm-2-b0', 'show'], ['m-1-1', 'm-3-2', 'fix'], ['m-3-3', 'm-4-b0', 'show'], ['m-3-4', 'm-4-b1', 'show']] },
 { id: 'n', n: 'D1', wide: 2900, lanes: L6, title: 'Proposed · imported line · the job text asks for a job · customer pay', src: 'ruled 12/14: the customer page keeps today’s plain sentence, held as customer text · Cause stays empty · sample text, not produced by the app',
   cols: [ imp,
     { type: 'lanes', head: 'Arrives with the RO', l: {0: [['ai', 'tire rotation']], 1: [['tech', ERT]]} },
     { type: 'cust', head: 'Customer · estimate', title: 'tire rotation', body: [ERT] },
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'after approval · no extra tap', l: {3: [['none', 'stays empty']], 4: [['ai', 'WE ROTATED THE TIRES.']], 5: [['ai', 'YOU ASKED US TO ROTATE THE TIRES.']]} },
     { type: 'cust', head: 'Customer · final report', title: 'tire rotation', body: ['YOU ASKED US TO ROTATE THE TIRES.', 'WE ROTATED THE TIRES.'] },
     { type: 'dms', body: [ERT, null, 'WE ROTATED THE TIRES.'] } ],
   arrows: [['n-1-0', 'n-2-t', 'show'], ['n-1-1', 'n-2-b0', 'show'], ['n-1-1', 'n-3-4', 'ai'], ['n-3-5', 'n-4-b0', 'show'], ['n-3-4', 'n-4-b1', 'show'], ['n-3-4', 'n-5-b2', 'tech'], ['n-1-0', 'n-4-t', 'show']] },
 { id: 'o', n: 'D2', wide: 2592, title: 'Today · imported line · a fee, not a job · customer pay', src: RUN + ' · same result for “MULTIPOINT: PERFORM MULTI POINT INSPECTION”' + IMPSRC,
   cols: [ imp,
     { type: 'lanes', head: 'Arrives with the RO', l: {0: [['ai', 'storage fee']], 1: [['tech', 'DSF: DATA STORAGE FEE']]} },
     { type: 'cust', head: 'Customer · estimate', title: 'storage fee', body: ['DSF: DATA STORAGE FEE'] },
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'after approval', l: {3: [['none', 'nothing written']], 4: [['none', 'nothing written · the line shows “Story not complete · Write it”']]} },
     { type: 'cust', head: 'Customer · final report', title: 'storage fee', body: ['DSF: DATA STORAGE FEE', GREY] } ],
   arrows: [['o-1-0', 'o-2-t', 'show'], ['o-1-1', 'o-2-b0', 'show']] },
 { id: 'q', n: 'D2', wide: 2900, title: 'Proposed · imported line · a fee, not a job · customer pay', src: 'ruled 12/14: no note, no parts and no listed job in the Complaint, so nothing is written · the “Story not complete” row is hidden on fee and inspection lines',
   cols: [ imp,
     { type: 'lanes', head: 'Arrives with the RO', l: {0: [['ai', 'storage fee']], 1: [['tech', 'DSF: DATA STORAGE FEE']]} },
     { type: 'cust', head: 'Customer · estimate', title: 'storage fee', body: ['DSF: DATA STORAGE FEE'] },
     { type: 'lanes', head: 'Mark complete', by: 'tech', sub: 'after approval', l: {3: [['none', 'stays empty']], 4: [['none', 'nothing written · no “Story not complete” row']]} },
     { type: 'cust', head: 'Customer · final report', title: 'storage fee', body: ['DSF: DATA STORAGE FEE'] },
     { type: 'dms', body: ['DSF: DATA STORAGE FEE', null, null] } ],
   arrows: [['q-1-0', 'q-2-t', 'show'], ['q-1-1', 'q-2-b0', 'show'], ['q-1-0', 'q-4-t', 'show'], ['q-1-1', 'q-4-b0', 'show']] },
 { id: 'r', n: 'P1', wide: 3500, lanes: L6, title: 'Proposed · pay type switched to warranty after the story is written', src: 'no change proposed: a warranty line gets its own Cause, Correction and customer text, rewritten from the tech’s note · texts are from the run, minus “using diagnostic scan tool”, which the tech never said',
   cols: [ cp,
     { type: 'lanes', head: 'Types the Complaint', by: 'tech', sub: 'advisor', l: {1: [['tech', LG]]} },
     { type: 'lanes', head: 'seconds later', l: {0: [['ai', 'Power Liftgate']]} },
     { type: 'lanes', head: 'Dictates a story note', by: 'tech', l: {2: [['tech', LN]]} },
     { type: 'lanes', head: 'Write Story', by: 'tech', l: {0: [['ai', 'liftgate']], 3: [['ai', LCA]], 4: [['ai', LCO]]} },
     { type: 'cust', head: 'Customer · page as customer pay', title: 'liftgate', body: [LCA] },
     { type: 'lanes', head: 'Switches pay type to Warranty', by: 'tech', sub: 'advisor · rewritten in seconds, no tap', l: {3: [['ai', WCA]], 4: [['ai', WCO.replace(' USING DIAGNOSTIC SCAN TOOL', '')]], 5: [['ai', WCT]]} },
     { type: 'cust', head: 'Customer · page as warranty', title: 'liftgate', body: [WCT] },
     { type: 'dms', body: [LG, WCA, WCO.replace(' USING DIAGNOSTIC SCAN TOOL', '')] } ],
   arrows: [['r-1-1', 'r-2-0', 'ai'], ['r-3-2', 'r-4-3', 'ai'], ['r-3-2', 'r-4-4', 'ai'], ['r-4-0', 'r-5-t', 'show'], ['r-4-3', 'r-5-b0', 'show'], ['r-3-2', 'r-6-3', 'ai'], ['r-3-2', 'r-6-4', 'ai'], ['r-6-4', 'r-6-5', 'ai'], ['r-6-5', 'r-7-b0', 'show'], ['r-4-0', 'r-7-t', 'show'], ['r-1-1', 'r-8-b0', 'tech'], ['r-6-3', 'r-8-b1', 'tech'], ['r-6-4', 'r-8-b2', 'tech']] },
];
