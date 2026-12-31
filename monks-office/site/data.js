/* Showcase copy: names, projects and tasks are placeholders. */
window.DM={
 teams:{product:{n:"Product Design",c:"#7A66FF"},ui:{n:"UI Design",c:"#2F8BEB"},graphics:{n:"Graphics",c:"#E8508C"},rnd:{n:"R&D",c:"#17A394"},dev:{n:"Development",c:"#E8932A"},theme:{n:"Themes",c:"#6FAE2E"}},
 projects:{atlas:{n:"Atlas Pay app",c:"#6D5EF5"},nimbus:{n:"Nimbus care dashboard",c:"#13A89E"},kite:{n:"Kite logistics website",c:"#E5487F"},orbit:{n:"Orbit rebrand",c:"#F2A33A"},lumen:{n:"Lumen design system",c:"#3B82F6"},pebble:{n:"Pebble storefront",c:"#8B5CF6"},dmweb:{n:"Design Monks website",c:"#FF7A1A"},lab:{n:"AI lab & tooling",c:"#10B981"},social:{n:"Social content",c:"#EC4899"}},
 people:[
  {id:"ayan",n:"Ayan",t:"Product Designer",team:"product",look:"Male_Adult_02",k:[["Checkout edge cases","pebble",1.5,0],["Client review revisions","nimbus",1.5,0],["Onboarding flow v3","atlas",3,1]]},
  {id:"omar",n:"Omar",t:"Product Designer",team:"product",look:"Male_Adult_08",k:[["Checkout edge cases","lumen",2,0],["Dashboard empty states","kite",2,0]]},
  {id:"nadim",n:"Nadim",t:"Product Designer",team:"product",look:"Male_Adult_06",k:[["Hi-fi for KYC screens","pebble",3,0],["Dashboard empty states","lumen",1.5,0]]},
  {id:"sami",n:"Sami",t:"Product Designer",team:"product",look:"Male_Adult_13",k:[["Component audit","lumen",3,0],["Usability test synthesis","lumen",1.5,1],["Component audit","kite",4,0],["Client call prep","atlas",2,0]]},
  {id:"rohan",n:"Rohan",t:"Product Designer",team:"product",look:"Male_Adult_07",k:[["Settings IA","pebble",1.5,0],["Component audit","kite",2,0]]},
  {id:"tariq",n:"Tariq",t:"Product Designer",team:"product",look:"Male_Adult_10",k:[["Onboarding flow v3","lumen",2,0],["Checkout edge cases","lumen",3,0],["Onboarding flow v3","lumen",3,0]]},
  {id:"naveed",n:"Naveed",t:"Product Designer",team:"product",look:"Business_Male_06",k:[]},
  {id:"imran",n:"Imran",t:"Graphic Designer",team:"graphics",look:"Male_Adult_17",k:[["Hero illustrations","orbit",2,0],["Pitch deck visuals","pebble",2,1],["Logo refinements","dmweb",2,0]],bl:"Need final brand colours from Orbit"},
  {id:"mahin",n:"Mahin",t:"Graphic Designer",team:"graphics",look:"Male_Adult_14",k:[]},
  {id:"pavel",n:"Pavel",t:"Graphic Designer",team:"graphics",look:"Male_Adult_20",k:[],where:"walk"},
  {id:"rafi",n:"Rafi",t:"R&D Designer",team:"rnd",look:"Male_Adult_04",k:[["Reel cover set","lab",2,0],["LinkedIn case-study post","social",2,0],["LinkedIn case-study post","lab",2,1],["Dribbble shot","lab",4,0],["Client call prep","social",2,0]]},
  {id:"nabil",n:"Nabil",t:"R&D Designer",team:"rnd",look:"Male_Adult_09",k:[["Dribbble shot","social",3,1],["LinkedIn case-study post","lab",3,1]],bl:"Stock images need licence approval"},
  {id:"hamza",n:"Hamza",t:"UI Designer",team:"ui",look:"Male_Adult_11",k:[["AI Playground demo prep","lab",2,0],["UI kit polish","lumen",3,0]]},
  {id:"zayan",n:"Zayan",t:"Developer",team:"dev",look:"Male_Adult_16",k:[["Pricing page build","dmweb",3,1],["API integration","dmweb",3,0]],bl:"API endpoints not ready"},
  {id:"rayan",n:"Rayan",t:"Theme Developer",team:"theme",look:"Business_Male_05",k:[]}
 ],
 tools:[
  {n:"Brief-to-Wireframe Generator",by:"omar",d:"Paste a client brief and get a low-fi wireframe outline with sections, content blocks and open questions."},
  {n:"Huly Hours Summarizer",by:"zayan",d:"Turns a Huly time export into per-project and per-person summaries for the weekly call."},
  {n:"WCAG Palette Checker",by:"ayan",d:"Checks every text and background pair in a palette against AA and AAA, and suggests the nearest passing shade."},
  {n:"Client Feedback Clusterer",by:"sami",d:"Groups messy client feedback from email and Figma comments into themes with priority and owner."},
  {n:"Figma Handoff Checklist",by:"tariq",d:"Flags missing auto-layout, unnamed layers and detached styles before dev handoff."},
  {n:"Case Study Writer",by:"nadim",d:"Drafts a Behance-ready case study from project notes: challenge, process and outcome."},
  {n:"Caption Studio",by:"nabil",d:"Writes Instagram and LinkedIn captions for R&D designs, with hashtag sets per channel."},
  {n:"Icon Naming Helper",by:"pavel",d:"Renames exported icon SVGs to the naming convention and builds a sprite sheet."},
  {n:"Proposal Estimator",by:"rohan",d:"Estimates design and dev hours for a proposal from a feature list."},
  {n:"UX Copy Linter",by:"naveed",d:"Flags vague button labels, passive error messages and inconsistent terms in UI copy."},
  {n:"Moodboard Prompt Builder",by:"rafi",d:"Builds image prompts from a brand's adjectives, references and colour palette."},
  {n:"Standup Note Taker",by:"hamza",d:"Takes a pasted standup transcript and returns who is doing what, blockers and follow-ups."}
 ],
 looks:["Male_Adult_18","Female_Adult_12","Male_Adult_12","Female_Adult_05","Female_Adult_14","Female_Adult_08","Male_Adult_14","Male_Adult_20","Male_Adult_17","Male_Adult_10","Male_Adult_07","Male_Adult_06","Male_Adult_02","Male_Adult_04","Male_Adult_08","Male_Adult_09","Male_Adult_11","Male_Adult_13","Male_Adult_16","Business_Male_05","Business_Male_06"],
 ranks:["Novice","Acolyte","Scribe","Artisan","Sage","Master","Grand Master"],
 rooms:[
  {id:"lobby",n:"Lobby",x0:-30,x1:-20,z0:-7,z1:7,go:[-23.5,3.4,1.2]},
  {id:"graphics",n:"Graphics",x0:-20,x1:-9,z0:-12,z1:-2.2,go:[-14.5,-4.2,0]},
  {id:"product",n:"Product Design",x0:-9,x1:9,z0:-12,z1:-2.2,go:[0,-3.6,0]},
  {id:"rnd",n:"R&D",x0:9,x1:20,z0:-12,z1:-2.2,go:[14.5,-4.2,0]},
  {id:"ui",n:"UI Design",x0:-20,x1:-13.5,z0:2.2,z1:11,go:[-16.75,4,3.14]},
  {id:"dev",n:"Development",x0:-13.5,x1:-7,z0:2.2,z1:11,go:[-10.25,4,3.14]},
  {id:"theme",n:"Themes",x0:-7,x1:-.5,z0:2.2,z1:11,go:[-3.75,4,3.14]},
  {id:"sync",n:"Sync room",x0:-.5,x1:10.5,z0:2.2,z1:11,go:[5,3.4,3.14]},
  {id:"cafe",n:"Café",x0:10.5,x1:20,z0:2.2,z1:11,go:[15.25,4,3.14]},
  {id:"play",n:"AI Playground",x0:20,x1:34,z0:-8,z1:8,go:[22.5,0,-1.57]}
 ]
};
