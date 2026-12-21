'use strict';
// Owner/admin build: the product does not require a customer license key.
(()=>{
 const el=id=>document.getElementById(id);
 const badge=el('licenseBadge');
 if(badge){
  badge.textContent='Admin access';
  badge.dataset.state='active';
  badge.onclick=null;
 }
 document.querySelector('button[data-page="license"]')?.remove();
 el('license')?.remove();
 el('licenseWarning')?.remove();
 el('licenseWebsite')?.remove();
 const versions=el('licenseVersions');
 if(versions)versions.textContent='Owner build 2.4.4 - license-free';
 const platform=el('licensePlatform');
 if(platform)platform.textContent='Windows / Admin';
 const owner='Gia H\u00E0o';
 const ownerBlock=document.querySelector('.sidefoot');
 if(ownerBlock)ownerBlock.firstChild.textContent=owner.toUpperCase();
 for(const p of document.querySelectorAll('p'))
  if(p.textContent.includes('B\u1EA3n quy\u1EC1n'))p.textContent='B\u1EA3n quy\u1EC1n '+owner;
 const footer=document.querySelector('.sidefoot span');
 if(footer)footer.textContent='Ve May Bay Live - 2.4.4';
})();
