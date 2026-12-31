// the home hero is version 1, written so in the page, with the green row at the foot. a link with ?hero=2 still opens the second one, with the form inside the search card
if(new URLSearchParams(location.search).get('hero')==='2'){const L=document.getElementById('lead');L.dataset.h=2;L.querySelector('.lc').appendChild(document.getElementById('verify'))}
