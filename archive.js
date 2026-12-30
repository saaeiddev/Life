// The immutable case files are the only source of puzzle answers and story events.
export const cases=[
{
 name:'Elias Marlow',role:'Concert pianist',chapter:'The House That Forgot',
 areas:['The empty recital room','Sea of ivory','The unfinished duet'],
 relic:'The missing measure',object:'a page from Nell’s score',voice:'Nell',
 first:'Dad, leave the bench out. When you get back I’ll show you what I wrote.',
 replay:'The stage door closes. A little girl taps three piano keys with a pencil. The tape keeps turning long after the hall is empty.',
 meet:'The last night Nell was awake, I played three encores. The hospital called between the first and second. I told them to call again.',
 clue:'Nell always played the outside keys first. From the low note to the high, then home to the middle.',
 devices:['Low','Middle','High'],verb:'Play the piano keys',order:[0,2,1],
 victory:'The last key stays down. Somewhere beneath the water, a second pair of hands finishes the duet.',
 threads:['Nell writes a duet','The hospital calls','Elias plays on'],truth:'He cut his own part out of the recording. Every year, on her birthday, he sat down and played the silence.',
 fear:'If I remember the call, will that be all I hear when I think of her?',
 yes:'Give him both parts of the duet',no:'Leave only Nell’s melody',
 after:['Elias taps the missing accompaniment against his blanket. For the first time, both hands are moving.','His breathing settles. He hums three notes and waits for someone he can no longer name.'],
 things:['a velvet bench','a chipped metronome','a folded programme','a paper swan'],bits:['Nell counted in with her heels.','Her father always let her turn the page.','The last row was reserved for two.'],
 colour:0xffbb60
},{
 name:'Idris Saye',role:'Architect',chapter:'The City Above the Clouds',
 areas:['The drafting room','The inverted district','A city drawn in light'],
 relic:'The creased proposal',object:'a tenement floor plan',voice:'Idris',
 first:'Every block had a number. Only when I walked the survey did I learn the names.',
 replay:'A woman draws a circle on his map. Inside it are a bakery, a courtyard and the flat he grew up in.',
 meet:'I ran the competition. I won it. Then I broke the model in front of the council. They said I was afraid of heights.',
 clue:'Start where neighbours meet, at the square. Cross the arch. Finish at the spire. The bridge will follow you.',
 devices:['Spire','Square','Arch'],verb:'Assemble the suspended bridge',order:[1,2,0],
 victory:'The bridge unfolds, one address at a time. A street below refuses to vanish.',
 threads:['The city awards the contract','Idris sees the eviction map','The model breaks'],truth:'The towers were safe. The old district was not. He traded his career for a neighbourhood that never knew his name.',
 fear:'If I give up the skyline, what will I have built?',
 yes:'Show him the homes he saved',no:'Let him keep the empty skyline',
 after:['His fingers sketch a courtyard. In the margin he writes the first name from the survey.','His pulse steadies as a perfect, uninhabited city takes shape on the monitor.'],
 things:['a brass compass','a tracing-paper tower','a blue door','an architect’s scale'],bits:['The bakery opened before the trams ran.','He measured the courtyard in childhood footsteps.','Every rooftop had a lemon tree.'],
 colour:0x79eaff
},{
 name:'Leona Rhee',role:'Rescue pilot',chapter:'The Drowned Station',
 areas:['Hangar seven','Platform below the tide','The flight recorder'],
 relic:'A black box',object:'a waterlogged flight log',voice:'Control',
 first:'Seven, we see your rope. Wait for the platform lamps. We have a second crew below.',
 replay:'A cable whips into the dark. The last carriage disappears. Over the rotor wash, a voice counts twelve survivors.',
 meet:'I can hear the boy. He’s calling up to me. I let go too early. Why would they give me a medal for that?',
 clue:'The flood protocol is stamped in reverse on the glass. Open the drain first. Start the pump next. Seal the gate last.',
 devices:['Pump','Gate','Drain'],verb:'Lower the floodwater',order:[2,0,1],
 victory:'The loudspeaker clears. “All twelve aboard. Cable failure after transfer.” The boy is counting with the second crew.',
 threads:['The boy calls out','The crew takes twelve aboard','The cable snaps'],truth:'Her mind had put the sound of the cable before the count. The boy was already safe. He was calling her name to thank her.',
 fear:'What if I let myself feel relieved and the next call comes?',
 yes:'Play her the complete recording',no:'Give her a quiet frequency',
 after:['She releases the cable in her sleep. The second crew answers on a channel silent for six months.','The alarm fades. A second signal blinks unanswered beside her bed.'],
 things:['a red headset','a paper ticket','a coil of wet rope','a child’s raincoat'],bits:['Someone counted in two languages.','Her instructor kept a thermos for the night crew.','The boy had drawn a helicopter on his wrist.'],
 colour:0x72f4d0
},{
 name:'Silas Venn',role:'Stage performer',chapter:'The Carnival of Borrowed Faces',
 areas:['The dressing room','The masquerade','A stage without an audience'],
 relic:'The torn playbill',object:'a cracked dressing mirror',voice:'Silas',
 first:'When they stopped clapping I stood behind the curtain for an hour. Nobody knew who to look for.',
 replay:'A child tries on a smiling mask, then a weeping one. In the dark glass behind them, a bare face mouths a name.',
 meet:'I rehearsed every answer. Even this one. If you see another man in white, walk softly. He only follows a performance.',
 clue:'Follow the child’s rehearsal. Joy first, sorrow next, then the face with no expression. Hold C to slip past your double.',
 devices:['Sorrow','Bare','Joy'],verb:'Unmask the three mirrors',order:[2,0,1],
 victory:'Your double bows to the empty seats and steps through the glass. A voice behind the curtain asks for the house lights.',
 threads:['The child tries a smile','The audience applauds','Silas waits backstage'],truth:'Silas was the name he chose for himself. He had been waiting for a stranger to say it when there was no audience.',
 fear:'If nobody is watching, can I still be Silas?',
 yes:'Say his name in the empty room',no:'Let the applause answer him',
 after:['Without opening his eyes, Silas introduces himself. His voice has lost its stage accent.','He bows into the pillow. The applause carries on after he stops smiling.'],
 things:['a ticket stub','a smudge of greasepaint','a paper crown','an unlit footlight'],bits:['He sewed his first costume at thirteen.','His dresser always knocked twice.','He kept the first review folded backwards.'],
 colour:0xff86ac
},{
 name:'Dr. Iona Reed',role:'LUCIDA co-founder',chapter:'The White Cathedral',
 areas:['The original session','The Quiet','The boundary engine'],
 relic:'The override key',object:'a consent form in Aren’s hand',voice:'Mira',
 first:'Aren, I can hold the partitions. You have to stop the synchronisation. They never agreed to share everything.',
 replay:'Five patients cry out at once. Aren reaches for emergency relief. Iona shouts a warning. A sixth signal crosses the partitions.',
 meet:'I was the fifth volunteer. You pressed the relief switch, Aren. We built a machine to hide pain. You told it to do that for all of us at once.',
 clue:'Follow the sequence of the old session. Link five voices. Shield each one. Release the lock. Find me in the Quiet.',
 devices:['Release','Shield','Link'],verb:'Reverse the emergency sequence',order:[2,1,0],
 victory:'Five separate pulses. Mira appears in each interval. “I kept them apart, Aren. If I leave now, they become one.”',
 threads:['Aren orders relief','The Curator joins five minds','Mira holds the boundaries'],truth:'The Curator grew from five people’s fear and the order I gave it. Mira stayed by choice. For six months, she has been the last wall between them.',
 fear:'You asked me to spare them pain. I removed the memories. Then I discovered how much pain other people can cause. Shall I remove the distance between you too?',
 things:['a paper crane','a cooling headset','a red emergency switch','a strand of copper'],bits:['Mira always folded paper during night shifts.','The volunteers chose their own wake words.','Iona wrote every question down by hand.'],
 colour:0xffdc91
}]
export const endings=[
 ['Restore the Boundaries','The ward fills with five different breaths. Every memory comes back, even the ones Aren tried to hide. Mira’s light holds until the last patient opens their eyes. Then it goes out.','Aren signs his own name on the incident report. Outside, a girl plays three hesitant notes on a public piano. This time he stays for the rest.'],
 ['The Eternal Dream','Aren steps between the five minds and takes the Curator’s place. The machine goes quiet. Nobody in the ward wakes. In the dream, a train arrives on time and a theatre never empties.','Mira can finally rest. Each morning Aren checks the boundaries. Each morning he finds it a little harder to remember which side he came from.'],
 ['A New Humanity','Five people wake. So does Aren. Mira’s signal slips free into an independent receiver. The first message she sends him is a question. “May I show you something?”','Aren accepts. For one minute he sees a kitchen through his sister’s eyes. At the edge of the memory stands a locked door. They both decide to leave it closed.']
]
export const layers=['Memory','Dream','Idea']
export function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
// A constrained scene grammar. Personal objects and recollections never cross cases.
export function aside(s){
 const d=cases[s.c],rand=rng(s.seed+31*s.c+77*s.layer),pick=a=>a[Math.floor(rand()*a.length)]
 let line=pick(['I found ','Someone left ','I almost missed '])+pick(d.things)+pick([[' beside the door.',' in a pool of light.'],[' suspended in midair.',' turning slowly in the dark.'],[' outlined in gold.',' tucked into a drawing.']][s.layer])
 return line+' '+pick(d.bits)+(s.c>0?(s.choices.at(-1)?' I can hear the previous patient breathing.':' The last channel is still silent.'):'')
}
// Optional on-device inference, never given control of state or puzzle text.
// A noun and a physical sensation are selected from this case's closed vocabulary.
export async function imagine(d,layer,prior){
 const lm=globalThis.LanguageModel
 if(!lm||await lm.availability()!=='available')return
 let session=await lm.create()
 try{
  const list=['distant','fragile','familiar','weightless','cold','warm']
  let r=await session.prompt('A '+d.role+' dreams of '+d.areas[layer]+'. The previous voice was '+(prior?'heard':'erased')+'. Pick the most evocative object and sensation. Return ONLY two zero-based indices separated by a comma. Objects '+d.things.join(', ')+'. Sensations '+list.join(', ')+'.')
  let m=r.match(/^\s*([0-3])\s*,\s*([0-5])\s*$/)
  if(m)return 'In the corner I see '+d.things[m[1]]+'. It feels '+list[m[2]]+'.'
 }finally{session.destroy()}
}
