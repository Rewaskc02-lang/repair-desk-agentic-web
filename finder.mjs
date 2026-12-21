// Search is local and works even when no model is connected.
export const benches = {
  textile: { room:'Textile studio', examples:'Loose buttons, torn seams and hems', bring:'Bring the clean garment and any matching buttons or thread.',
    terms:'shirt t shirt tshirt pants trouser trousers dress denim jean jeans fabric hole holes torn tear rip ripped sewing stitch stitching seam patch clothes jacket zip zipper button hem thread bag clothing'},
  electronics: { room:'Electronics lab', examples:'Headphones, remotes and battery covers', bring:'Bring the device, its cable and the model number if you know it.',
    terms:'device devices headphone headphones audio speaker cable charger remote multimeter electrical mouse keyboard electronics battery cover loose radio precision driver screwdriver controller'},
  cycle: { room:'Bike shed', examples:'Flat tyres, loose seats and handlebars', bring:'Bring your bike and a spare tube if you have one.',
    terms:'bike bikes bicycle cycling tire tyre flat pump tires tyres tube puncture wheel saddle seat brake handlebar chain pedal hex key'}
};

export function matchSessions(sessions,{query='',day='',mine=false}={}) {
  const words=query.toLowerCase().match(/[a-z0-9]+/g) || [];
  const ignore=new Set('a an i in my to is are for the what where when which with and do you have need fix fixing repair broken can me has help on it please how of want'.split(' '));
  const tokens=words.filter(word=>!ignore.has(word));
  return sessions.filter(s=>{
    if ((mine&&!s.reserved)||!s.time.startsWith(day)) return false;
    const b=benches[s.id];
    const index=[s.name,s.time,...s.tools,b.room,b.examples,b.terms].join(' ').toLowerCase().split(/[^a-z0-9]+/);
    return (!query.trim()||words.length>0)&&tokens.every(word=>index.some(term=>term.startsWith(word)));
  });
}
