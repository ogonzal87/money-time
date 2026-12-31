// A face for each job: two solid eyes and a mouth, and the mood that comes with the work. Drawn on 40 by 30.
// `eyes` look around and blink, `mouth` turns into a gasp when someone is picked up.
const both = (left) => left + `<g transform="translate(40) scale(-1 1)">${left}</g>`;
const dome = '<path d="M8.200 14.200C7.800 7.600 10.400 4.400 13.200 4.600c2.900.2 4.600 3.800 4.300 9.400q-4.600 1-9.300.2z"/>';
const spark = (x, y, s) => `<path class="glint" d="M${x} ${y - s}q.3 ${s * 0.8} ${s} ${s}-${s * 0.7}.2-${s} ${s}-.3-${s * 0.8}-${s}-${s} ${s * 0.7}-.2 ${s}-${s}z"/>`;
const FACES = {
  // Designer: has seen the kerning
  151255: { eyes: '<path d="M7 14.200C5.800 7 9 3.800 12.600 4c3.600.2 5.600 3.400 5.200 8.200q-5.600-1.400-10.800 2z"/><path d="M22.400 11.600C22 6 24.200 3 27.400 3.200c3.700.2 6.300 4.300 5.800 9.800q-5-3.300-10.800-1.400z"/>', mouth: '<path d="M10.500 26.600c-.4-4.800 6.500-6.400 18-5-6.500.4-9 1.500-11.200 3.600-2 1.900-4.600 2.400-6.800 1.400z"/>' },
  // Engineer: could have been a ticket
  151252: { eyes: '<path d="M7 7.600l11-.6c.2 5-2 7.600-5 7.600-3.400 0-5.800-2.600-6-7z"/><path d="M22.500 7l11 .6c-.2 4.400-2.600 7-6 7-3 0-5.200-2.600-5-7.600z"/>', mouth: '<path d="M12.800 25.200c3-3.600 9-5 14.600-3.400q.8 2-.6 2.200c-5-.2-9.500.3-14 1.200z"/>', thin: '<path d="M8.500 17.400q4 2 8.500-.2M23.500 17.200q4.500 2.200 8.500.2"/>' },
  // Project manager: everything is on track!
  131082: { eyes: both(dome), mouth: '<path d="M6.500 19.500c1-.6 1.800-.3 2.600.4 6.400 4.500 15.200 4.500 21.800-.6.900-.7 2-.7 2.600.2-6.600 9.800-20.600 10-27 0z"/>' },
  // Engineering manager: holding it together
  113021: { eyes: '<path d="M7.400 13.600C6.600 7 9.600 3.600 12.800 3.800c3.400.2 5.600 3.600 5 9q-5 2.200-10.400.8z"/><path d="M22.200 12.800c-.6-5.400 1.600-8.800 5-9 3.200-.2 6.200 3.200 5.400 9.800q-5.400 1.400-10.400-.8z"/>', mouth: '', wire: '<path d="M4.500 24.500q3-4 6.200-1.600t6.200-.2 6.200 0 6.200 0 6-1.200"/>' },
  // Data scientist: nobody opened the dashboard
  152051: { eyes: both('<path d="M6 11.400q6.500-1.200 11.200-5.400c1.800 5-.2 9-3.800 9.400-3.300.3-6.200-1.400-7.400-4z"/>'), mouth: '', wire: '<path d="M13.500 25q6-5 13 0"/>' },
  // Marketing: loves it already
  112021: { eyes: both('<path d="M7 12.500C6.500 7 9.600 3.400 13 3.600c3.600.2 5.400 4 5 8.600-.3 3.400-10.500 4-11 .3z"/>') + spark(15.2, 6.6, 3.6) + spark(29.6, 6.6, 3.6), mouth: '', wire: '<path d="M12 21.500q4.500 5.600 10.500.4"/>' },
  // Research: has one more question
  131161: { eyes: '<path d="M8 12q4-4.600 9.500-3.800c.6 3.700-1.300 5.700-4.300 5.800-2.300 0-4.200-.6-5.200-2z"/><path d="M22.500 9.600c0-4 2.400-6.800 5.500-6.800s5.600 2.900 5.600 6.600-2.400 6.600-5.600 6.600-5.500-2.600-5.500-6.400z"/>', mouth: '', wire: '<path d="M13 24q2-3 4.200-.8t4.200-.2 4.600-1"/>' },
  // Operations: who moved the deadline
  111021: { eyes: both('<path d="M6.500 4.200q5.500 4.300 12 6.600c-1 4-4.500 5.600-7.700 4.600C7 14.200 5.600 9.600 6.500 4.200z"/>'), mouth: '', wire: '<path d="M11.500 25q8-5.400 17-.8"/>' },
  // Lawyer: no comment
  231011: { eyes: '<path d="M7 9.600l11-.2c0 3.200-2.400 4.800-5.400 4.800S7.200 12.800 7 9.600z"/><path d="M22.300 6.800l11-1.200c.4 5-2 8.200-5.200 8.400-3.300.2-5.500-2.800-5.800-7.200z"/>', mouth: '', wire: '<path d="M13.500 23.500h13"/>' },
  // Chief executive: sunglasses, indoors
  111011: { eyes: '', gear: '<path d="M4 5.500q16 1.600 32 0c.4 6-2.400 9.800-7.400 9.800-4.200 0-6.200-2.600-7-7.200h-3.200c-.8 4.600-2.800 7.200-7 7.200-5 0-7.800-3.800-7.400-9.800z"/>', mouth: '<path d="M13.500 23.200c5.200 1.400 10.300.4 14-3.200 1-.8 2 .2 1.600 1.300-3 5-10.400 6.500-15.300 3.700-1.100-.7-1.300-1.500-.3-1.800z"/>' },
};
export const face = (job) => {
  const f = FACES[job], late = -(Math.random() * 6).toFixed(2);
  return `<svg class="face" viewBox="0 0 40 30" aria-hidden="true" style="--late:${late}s"><g class="look"><g class="eyes">${f.eyes}</g></g>${f.gear ?? ''}<g class="mouth">${f.mouth}<g class="wire">${f.wire ?? ''}</g></g><g class="thin">${f.thin ?? ''}</g><ellipse class="gasp" cx="20" cy="23.500" rx="3.200" ry="4"/></svg>`;
};
