import type {Subject,Topic} from './types';
const now=new Date().toISOString();
export const starterSubjects:Subject[]=[
{id:'english-language',name:'English Language',examBoard:'Pearson Edexcel',colour:'#e8795a',createdAt:now},
{id:'english-literature',name:'English Literature',examBoard:'Pearson Edexcel',colour:'#9b87d5',createdAt:now},
{id:'mathematics',name:'Mathematics',examBoard:'Pearson Edexcel',colour:'#4c8cdb',createdAt:now},
{id:'biology',name:'Biology',examBoard:'Pearson Edexcel',colour:'#3a9d83',createdAt:now},
{id:'chemistry',name:'Chemistry',examBoard:'Pearson Edexcel',colour:'#d19b43',createdAt:now},
{id:'physics',name:'Physics',examBoard:'Pearson Edexcel',colour:'#6584b8',createdAt:now},
{id:'history',name:'History',examBoard:'Not set',colour:'#a97855',createdAt:now},
{id:'geography',name:'Geography',examBoard:'Not set',colour:'#579b70',createdAt:now}
];
const rows:Record<string,string[]>={
mathematics:['Number: integers, fractions and decimals','Ratio, proportion and rates of change','Algebra: expressions and equations','Graphs and coordinates','Geometry and measures','Probability','Statistics'],
biology:['Cell biology','Organisation','Infection and response','Bioenergetics','Homeostasis and response','Inheritance, variation and evolution','Ecology'],
chemistry:['Atomic structure and the periodic table','Bonding, structure and properties','Quantitative chemistry','Chemical changes','Energy changes','Rate and extent of chemical change','Organic chemistry','Chemical analysis','Chemistry of the atmosphere','Using resources'],
physics:['Energy','Electricity','Particle model of matter','Atomic structure','Forces','Waves','Magnetism and electromagnetism'],
'english-language':['Reading: information and ideas','Reading: language and structure','Writing: creative prose','Writing: viewpoints and perspectives','Spoken language'],
'english-literature':['Shakespeare play','19th-century novel','Modern text','Poetry anthology','Unseen poetry'],
history:['Period study','Thematic study','Wider world depth study','British depth study'],
geography:['Natural hazards','Living world','Physical landscapes','Urban issues and challenges','Changing economic world','Resource management','Fieldwork']
};
export const starterTopics:Topic[]=Object.entries(rows).flatMap(([subjectId,titles])=>titles.map((title,i)=>({id:subjectId+'-'+(i+1),subjectId,title,specificationRef:'',status:'learning',notes:'',updatedAt:now,source:'starter'})));
