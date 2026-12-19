// Fastest CSV Dedupe Sprint in Node — round 4 entry writer.
// Writes the judged main.mjs program text to entry.txt (1..1000 chars).
//
// Three original approaches drafted in-session:
//  A) text.split('\n') + Set filter — clear, but allocates an array of
//     every line plus a second filtered array; rejected on speed/memory.
//  B) readline async stream, line by line — low memory, but per-line
//     async iterator overhead and more state; rejected on speed/lean.
//  C) CHOSEN: one latin1 read (bytes map 1:1, so unicode, any encoding
//     and quoted commas pass through byte-exact), a native indexOf('\n')
//     scan slicing whole lines, and ONE hash probe per row: seen.add(row)
//     and keep the row only if seen.size grew — no has()+add() double
//     hash. Header enters the set first, so it prints once and a data
//     row equal to it is dropped. One trailing '\n' is stripped first,
//     ignoring a single trailing empty line; CRLF keeps its '\r' as part
//     of the whole line. Kept rows join once, one write, every line
//     newline-terminated. The /input/<id>.in name is discovered, not
//     hardcoded, and mirrored to /output/<id>.out.
import { mkdirSync, writeFileSync } from "node:fs";

const entry = `// main.mjs - one read, one hash probe per row, one write.
// latin1 maps bytes 1:1: unicode, any encoding and quoted
// commas pass through byte-exact; rows compare as whole lines.
import{readdirSync,readFileSync,writeFileSync,mkdirSync}from'node:fs';
mkdirSync('/output',{recursive:true});
for(const name of readdirSync('/input')){
 if(!name.endsWith('.in'))continue;
 let text=readFileSync('/input/'+name,'latin1');
 if(text.endsWith('\\n'))text=text.slice(0,-1); // trailing empty line
 const seen=new Set(),out=[];
 let pos=0;
 while(pos<text.length){
  let end=text.indexOf('\\n',pos);
  if(end<0)end=text.length;
  const row=text.slice(pos,end);
  const before=seen.size;
  seen.add(row); // header first: printed once, never repeated
  if(seen.size>before)out.push(row); // grew => first occurrence, order kept
  pos=end+1;
 }
 writeFileSync('/output/'+name.slice(0,-3)+'.out',
   out.length?out.join('\\n')+'\\n':'','latin1');
}
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/entry.txt", entry, "utf8");
