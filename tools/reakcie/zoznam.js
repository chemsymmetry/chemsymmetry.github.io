// výpis: node zoznam.js 01 02 | …   (názvy a zápisy)
const L=require('./lib.js'),fs=require('fs');global.MISS=new Set();const w=process.argv.slice(2);
fs.readdirSync(__dirname).filter(f=>/^\d\d-/.test(f)&&(!w.length||w.some(x=>f.startsWith(x)))).sort().forEach(f=>require('./'+f)((e,k,n,y,o)=>console.log(f.slice(0,2)+' '+n[0]+' | '+e+' | '+k),L));
