/* Original low-resolution artwork, drawn at native pixel scale. */
(() => {
  "use strict";

  function surface(canvas, width, height) {
    canvas.width = width;
    canvas.height = height;
    canvas.style.imageRendering = "pixelated";
    const ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const rect = (x, y, w, h, color) => {
      ctx.fillStyle = color;
      ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    // Scan rows directly so diagonal edges keep their square pixel steps.
    function shape(points, color) {
      const ys = points.map(p => p[1]);
      for (let y = Math.floor(Math.min(...ys)); y < Math.ceil(Math.max(...ys)); y++) {
        const edges = [];
        for (let i = 0; i < points.length; i++) {
          const a = points[i], b = points[(i + 1) % points.length];
          const row = y + 0.5;
          if ((a[1] > row) !== (b[1] > row)) {
            edges.push(a[0] + (row - a[1]) * (b[0] - a[0]) / (b[1] - a[1]));
          }
        }
        edges.sort((a, b) => a - b);
        for (let i = 0; i + 1 < edges.length; i += 2) {
          const x = Math.round(edges[i]);
          rect(x, y, Math.round(edges[i + 1]) - x, 1, color);
        }
      }
    }
    return { rect, shape };
  }

  function sprite(canvas, rows, palette, width = 24, height = 24) {
    const { rect } = surface(canvas, width, height);
    const x0 = Math.floor((width - Math.max(...rows.map(r => r.length))) / 2);
    const y0 = Math.floor((height - rows.length) / 2);
    rows.forEach((row, y) => [...row].forEach((c, x) => {
      if (palette[c]) rect(x0 + x, y0 + y, 1, 1, palette[c]);
    }));
  }

  const explorer = [
    "       dddddd      ",
    "     ddyyyyyydd    ",
    "    dyyhhyyyyyyd   ",
    "    dyyyyyyyyggd   ",
    "    dggggggggggdd  ",
    "   dyyyyyyyyyyyyyd ",
    "  dddddddddddddddd ",
    "    dbrpppppbrd    ",
    "    dbpwdppdwbd    ",
    "   dpppwdppdwppd   ",
    "    drppppppprd    ",
    "     dprppprpd     ",
    "    ddssssssdd     ",
    "   dkbsssssbbkd    ",
    "   dkbbsstbbbkdd   ",
    "   dppbssbbbbppd   ",
    "   drpdskyybdprd   ",
    "    ddkkkkkkkdd    ",
    "     dkkd dkkd     ",
    "    dqqqd dqqqd    ",
    "    ddddd ddddd    "
  ];
  const explorerColors = { d:"#282942", y:"#dcaa58", h:"#ffe5a0", g:"#81704a", b:"#47769d",
    r:"#d98968", p:"#ffcd99", w:"#fff4d7", s:"#dc514b", t:"#ff9d75", k:"#34475e", q:"#835e4d" };
  window.paintPlayer = (canvas, pose = "idle") => {
    const rows = explorer.slice();
    if (pose === "look") {
      rows.splice(6, 6, "  dddddddddddddddd ", "    dbpwwppwwbd    ", "   dpprdwpdwpppd   ",
        "   drrpppppppprd   ", "    drppppppprd    ", "     dprpprrpd     ");
    } else if (pose === "climb") {
      rows.splice(7, 14, "    dqqqqqqqqqd dppd", "    dqqqqqqqqqd dprd", "    dbqqqqqqqbd dbbd",
        "    drqqqqqqqrd dbbd", "     dqqqqqqqd dbbd ", "  dpddsssssddd bbd  ", "  drdbbssssbbdbbd   ",
        "  dbbbyyyyyybbbd    ", "   dbdyhyyyydkd     ", "    ddyooooydkd     ", "     dyyyyyydkd     ",
        "     dkkkddkkkqd    ", "    dkkkd dqqqqd    ", "    dqqqd           ");
    } else if (pose === "stride") {
      rows.splice(13, 8, "  ddbbsssssbbkd    ", " dppbbbsstbbbbkd   ", " drpdbbsbbbbbdppd  ", "  dd dbskyybd drd  ",
        "    dkkkkkkkd dd   ", "   dkkkddddkkd     ", " dqqqkd    dkqqd   ", " ddddd      dqqqd  ");
    }
    sprite(canvas, rows, explorerColors);
  };

  const symbols = {
    flag: ["  dd        ","  ddooooo   ","  ddohhhooo ","  ddoooooooo","  ddoooood  ","  ddoood    ","  dd        ","  dd        ","  dd        "," dddd       "],
    ladder: [" dd     dd "," dh     hd "," dhdddddhd "," dhhhhhhhd "," dh     hd "," dh     hd "," dhdddddhd "," dhhhhhhhd "," dh     hd "," dh     hd "," dhdddddhd "," dhhhhhhhd "," dd     dd "],
    slide: ["  ddddd      ","  dhoood     ","  ddhhhod    ","  dd dhhod   ","  dd  dhhod  "," ddd   dhhod ","  dd    dhhod"," ddd     dhhh","  dd      ddd"],
    mountain: ["       d       ","      dhd      ","     dhhhd     ","    dhhhhhdd   ","   doohhohdhd  ","  dooohooohhhd "," doooooooohoooh","ddddddddddddddd"]
  };
  window.paintIcon = (canvas, name) => {
    const palettes = {
      flag: { d:"#5e413d", o:"#ec7850", h:"#ffb964" },
      ladder: { d:"#286e65", h:"#67bf98" },
      slide: { d:"#a24549", o:"#ed796d", h:"#ffb296" },
      mountain: { d:"#4d487c", o:"#8984bd", h:"#e4e2ff" }
    };
    sprite(canvas, symbols[name] || symbols.flag, palettes[name] || palettes.flag, 16, 16);
  };

  window.paintSky = canvas => {
    const bounds = canvas.getBoundingClientRect();
    const H = 96;
    const W = Math.round(Math.max(210, Math.min(1100, (bounds.width / (bounds.height || 1) || 5) * H)));
    const { rect, shape } = surface(canvas, W, H);
    rect(0, 0, W, H, "#c8eeff");
    rect(0, 54, W, 42, "#d8f4ff");
    rect(0, 75, W, 21, "#e6f6fd");

    function cloud(x, y, s) {
      const r = (a,b,w,h,c) => rect(x+a*s,y+b*s,w*s,h*s,c);
      const cream = "#fffdf4", shadow = "#b6d9ec";
      r(0,8,39,3,shadow); r(4,5,32,4,cream); r(9,2,11,4,cream);
      r(12,0,6,3,cream); r(19,4,8,3,cream); r(25,3,5,4,cream);
      r(1,8,40,2,cream); r(7,10,23,1,"#deedf4");
    }
    cloud(W*.03, 15, .8); cloud(W*.21, 7, .65); cloud(W*.37, 25, 1.2);
    cloud(W*.54, 8, .7); cloud(W*.66, 32, .9); cloud(W*.88, 9, 1.25);
    cloud(W*.27, 56, .65); cloud(W*.91, 50, .8);

    // Layered, snow-tipped peaks along the bottom of the horizon.
    function peak(x,y,w,h,face,shade,snow) {
      shape([[x-w,y+h],[x,y],[x+w,y+h]],face);
      shape([[x,y],[x+w,y+h],[x+w*.22,y+h],[x+w*.1,y+h*.58],[x-w*.09,y+h*.43]],shade);
      shape([[x-w*.3,y+h*.3],[x,y],[x+w*.25,y+h*.25],[x+w*.12,y+h*.22],[x+w*.05,y+h*.28],[x-w*.06,y+h*.17],[x-w*.15,y+h*.26]],snow);
    }
    for(let x=-10,i=0;x<W+65;x+=46,i++){
      const y=74+Math.round(Math.sin(i*1.72)*9);
      peak(x,y,48,33,"#c4cee9","#b2c1e2","#f1f5ff");
    }
    for(let x=-12,i=0;x<W+50;x+=39,i++){
      const y=88+Math.round(Math.cos(i*1.67)*8);
      peak(x,y,33,26,"#afaed6","#979cc7","#d9d9ee");
    }

    function island(x,y,s,hasFlag) {
      const poly=(v,c)=>shape(v.map(([a,b])=>[x+a*s,y+b*s]),c);
      const box=(a,b,w,h,c)=>rect(x+a*s,y+b*s,w*s,h*s,c);
      poly([[-28,0],[28,0],[25,7],[18,9],[16,14],[9,14],[6,20],[1,20],[-3,26],[-7,21],[-8,15],[-15,14],[-17,10],[-23,9]],"#736380");
      poly([[-24,3],[-7,4],[-8,13],[-13,12],[-16,7],[-22,7]],"#ac8b8b");
      poly([[0,4],[20,3],[14,9],[9,10],[5,16],[0,18],[-4,21],[-3,11]],"#958393");
      poly([[-27,0],[-21,-3],[-11,-3],[-7,-5],[14,-5],[20,-3],[27,-3],[31,0],[27,4],[15,4],[13,6],[3,5],[-3,7],[-10,4],[-24,4]],"#498d78");
      poly([[-27,0],[-19,-3],[-9,-3],[-7,-5],[14,-5],[21,-2],[27,-2],[29,0],[17,1],[8,0],[-3,3],[-11,1],[-19,2]],"#a8d77b");
      for (const [a,b,k] of [[-16,-2,.72],[-10,-4,1.05],[15,-4,.67]]) {
        box(a,b-4*k,2*k,4*k,"#70564f");
        poly([[a-4*k,b-3*k],[a,b-12*k],[a+4*k,b-3*k]],"#43786e");
        poly([[a-3*k,b-6*k],[a,b-13*k],[a+2*k,b-6*k]],"#65a187");
      }
      box(-20,-1,2,1,"#ffeca7"); box(8,-3,2,1,"#fff0b7");
      if(hasFlag) {
        box(3,-19,1,15,"#55475e"); box(4,-19,7,4,"#df585e"); box(8,-16,5,2,"#f29373");
      }
      box(3,25,3,2,"#9f8d9e"); box(-11,21,2,2,"#aca1aa");
    }
    island(W*.51, 63, .55, false); island(W*.93, 68, .92, true);

    const bx=Math.round(W*.755), by=9;
    const balloon=[
      "         ddddddd         ",
      "      dddyyhhhyoddd      ",
      "    ddoyyyyhhhyoooadd    ",
      "   dooyyyyhhhhyyoooaad   ",
      "  dooyyyyhhhhhyyooooaad  ",
      " dooyyyyyhhhhhyyyoooaaad ",
      " dooyyyyhhhhhhyyyoooaaad ",
      "dooyyyyyhhhhhhyyyooooaaad",
      "dooyyyyyhhhhhhyyyooooaaad",
      "dooyyyyyhhhhhhyyyooooaaad",
      "dooyyyyyyyyyyyyyyooooaaad",
      " doooooooooyyyoooooooooa ",
      " dwwwwwwwwwwwwwwwwwwwwad ",
      "  dwwwwwwwwwwwwwwwwwwad  ",
      "  doooyyyhhhhyyyyoooad   ",
      "   dooyyyyhhhyyyooooad   ",
      "    dooyyyhhhyyyooaad    ",
      "     dooyyyhyyyooaad     ",
      "      dooyyyyyooaad      ",
      "       dooyyyooaad       ",
      "        ddddddddd        ",
      "         r  f  r         ",
      "         r  h  r         ",
      "          r f r          ",
      "         ddddddd         ",
      "         dbbnbbd         ",
      "          dbnbd          ",
      "          ddddd          "
    ];
    const colors={d:"#77545c",y:"#ffbf59",h:"#ffdf8c",o:"#f49449",a:"#dc7150",w:"#fff2bf",r:"#867177",f:"#e9694f",b:"#b7845d",n:"#dfad70"};
    balloon.forEach((row,y)=>[...row].forEach((c,x)=>{if(colors[c])rect(bx+(x-12)*2,by+y*2,2,2,colors[c]);}));
    for(const [x,y] of [[.62,25],[.65,22],[.86,40]]){
      rect(W*x,y,2,1,"#7897ad"); rect(W*x+2,y+1,2,1,"#7897ad"); rect(W*x+4,y,2,1,"#7897ad");
    }
  };
  const sceneColors = {
    meadow: ["#b2dce8","#c3e5e9","#d6ebe9","#e6efdf","#f5ecd0"],
    cloud: ["#c5bce7","#d2c7ee","#e7d4ed","#f5dfeb","#ffe7dc"],
    observatory: ["#404879","#505987","#606998","#777fa6","#9296b6"]
  };
  function seedRandom(seed) {
    let state = seed >>> 0;
    return () => {
      state = (Math.imul(1664525, state) + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  window.paintLandscape = (canvas, biome = "meadow") => {
    const box = canvas.getBoundingClientRect();
    const w = Math.max(180, Math.min(640, Math.round((box.width || 800) / 2.5)));
    const h = Math.max(115, Math.min(540, Math.round((box.height || 440) / 2.5)));
    const { rect, shape } = surface(canvas,w,h);
    const sky = sceneColors[biome] || sceneColors.meadow;
    const random = seedRandom(43563);
    const cloudZone = biome === "cloud", night = biome === "observatory";
    function disc(x,y,r,c) {
      for(let dy=-r;dy<=r;dy++){
        const dx=Math.floor(Math.sqrt(r*r-dy*dy));
        rect(x-dx,y+dy,dx*2+1,1,c);
      }
    }
    function cloud(x,y,s) {
      const fill=cloudZone?"#fff1ed":"#fff9df", base=cloudZone?"#e0cedf":"#c6e0df";
      const path=[[-23,5],[-23,2],[-18,2],[-18,0],[-13,0],[-13,-3],[-9,-3],[-9,-6],[-3,-6],[-3,-8],[3,-8],[3,-5],[8,-5],[8,-2],[15,-2],[15,0],[19,0],[19,2],[24,2],[24,4],[29,4],[29,6],[-18,6],[-18,5]];
      const hull=path.map(([a,b])=>[x+a*s,y+b*s]);
      shape(hull.map(([a,b])=>[a,b+2*s]),base);shape(hull,fill);
      rect(x-17*s,y+6*s,13*s,1*s,"#e9e7df");rect(x+14*s,y+8*s,8*s,1*s,base);
    }
    function ridge(x,y,width,height,base,shade,snow) {
      const p=(vertices,color)=>shape(vertices.map(([a,b])=>[x+a*width,y+b*height]),color);
      p([[-1,1],[-.6,.6],[-.49,.56],[-.28,.28],[-.2,.24],[0,0],[.16,.1],[.35,.36],[.47,.4],[.65,.63],[1,1]],base);
      p([[0,0],[.16,.1],[.35,.36],[.47,.4],[.65,.63],[1,1],[.27,1],[.1,.65],[.14,.5],[-.04,.32],[.045,.19]],shade);
      p([[-.31,.32],[-.28,.28],[-.2,.24],[0,0],[.16,.1],[.35,.36],[.23,.30],[.14,.18],[.1,.23],[.035,.12],[-.02,.23],[-.045,.18],[-.18,.32],[-.18,.27]],snow);
    }
    function pine(x,y,s,face,shade) {
      const p=(v,c)=>shape(v.map(([a,b])=>[x+a*s,y+b*s]),c);
      rect(x-s,y-4*s,2*s,6*s,shade);
      p([[-7,0],[-5,-3],[-7,-3],[-3,-8],[-5,-8],[-2,-12],[-3,-12],[0,-19],[3,-12],[2,-12],[5,-8],[3,-8],[7,-3],[5,-3],[7,0]],face);
      p([[0,-19],[3,-12],[2,-12],[5,-8],[3,-8],[7,-3],[5,-3],[7,0],[1,0],[2,-3],[0,-3],[2,-7],[0,-7],[1,-11],[0,-11]],shade);
    }
    function island(x,y,s) {
      const p=(v,c)=>shape(v.map(([a,b])=>[x+a*s,y+b*s]),c);
      p([[-23,0],[21,0],[17,6],[14,7],[10,14],[6,12],[1,21],[-4,15],[-7,16],[-13,9],[-17,9]],"#ad91b7");
      p([[-22,0],[2,0],[-2,6],[-2,12],[-4,15],[-7,15],[-12,9],[-17,9]],"#c6a8bc");
      p([[-24,0],[-17,-3],[-10,-3],[-7,-5],[9,-5],[12,-3],[18,-3],[23,0],[17,3],[10,3],[6,5],[-4,3],[-11,4],[-16,2]],"#95bbaa");
      p([[-23,0],[-17,-3],[-10,-3],[-7,-5],[9,-5],[13,-3],[18,-3],[22,-1],[10,0],[7,2],[0,1],[-7,2],[-12,0]],"#d4dda9");
      pine(x-6*s,y-3*s,.65*s,"#90b5ac","#79a79e");
      pine(x-12*s,y-2*s,.4*s,"#a3c0af","#85b0a5");
      rect(x+7*s,y+13*s,2*s,3*s,"#c1aac5"); rect(x+3*s,y+23*s,3*s,2*s,"#d0b8cb");
    }

    sky.forEach((color,i)=>rect(0,Math.floor(i*h/5),w,Math.ceil(h/5)+1,color));
    if(night) {
      for(let i=0;i<w*.25;i++){
        const x=random()*w,y=random()*h*.77, shine=random();
        rect(x,y,1,1,shine>.4?"#f3e7c8":"#afb2d3");
        if(shine>.93){rect(x-1,y,3,1,"#e6d5be");rect(x,y-1,1,3,"#fff2c8");}
      }
      const x=Math.round(w*.15),y=Math.round(h*.14);
      disc(x,y,10,"#f6e5b1");disc(x+5,y-3,9,sky[0]);
      ridge(w*.75,h*.45,w*.65,h*.55,"#8f92ac","#80849e","#b0afbd");
      ridge(w*.07,h*.53,w*.48,h*.5,"#7a829c","#6f7794","#9eabc0");
      // Domed hilltop observatory and lantern-lit annex.
      const domeX=Math.round(w*.79), domeY=Math.round(h*.70);
      shape([[0,h],[0,h*.95],[w*.40,h*.94],[w*.68,domeY+15],[w,domeY+4],[w,h]],"#585e7e");
      rect(domeX-20,domeY,40,14,"#c2b9bb");
      disc(domeX,domeY,17,"#69799c");rect(domeX-17,domeY,34,14,"#c2b9bb");
      for(let r=0;r<16;r++){const dx=Math.round(Math.sqrt(17*17-r*r)*.40);rect(domeX-dx,domeY-r,2,1,"#93a0b1");}
      rect(domeX-20,domeY,40,3,"#4e536f");rect(domeX-16,domeY+12,32,2,"#8b8397");
      for(let i=-12;i<15;i+=8){rect(domeX+i,domeY+6,3,5,"#6c667a");rect(domeX+i,domeY+6,2,3,"#ffe09b");}
      rect(domeX+18,domeY+8,21,8,"#aaa3b0");
      shape([[domeX+15,domeY+8],[domeX+22,domeY+3],[domeX+34,domeY+3],[domeX+42,domeY+8]],"#5e6282");
      rect(domeX,domeY-21,1,3,"#e2d3bd");
    } else {
      const sx=w*(cloudZone?.19:.77),sy=h*.16;
      disc(sx,sy,14,cloudZone?"#efe0dd":"#f0e5b5");disc(sx,sy,11,cloudZone?"#fff2dc":"#ffedac");
      for (const [x,y,s] of [[.06,.14,.8],[.34,.25,.9],[.56,.09,.55],[.87,.33,.85],[.15,.44,.58]]) {
        cloud(w*x,h*y,s);
      }
      if(cloudZone) {
        island(w*.83,h*.19,.62);island(w*.09,h*.53,.8);island(w*.91,h*.68,1.1);
        for(let i=0;i<12;i++){cloud(i*w/10-12,h*(.78+random()*.16),1.2+random());}
        for(let i=0;i<10;i++){cloud(i*w/8-15,h*.99+random()*8,1.6+random()*.8);}
      } else {
        ridge(w*.1,h*.40,w*.4,h*.49,"#b8cccc","#a8bfca","#ebebe0");
        ridge(w*.57,h*.32,w*.43,h*.6,"#b7cdce","#a3bac5","#f4f0df");
        ridge(w*.93,h*.39,w*.37,h*.55,"#c1d0ca","#adbfbe","#eeefdf");
        ridge(w*.26,h*.51,w*.37,h*.45,"#99b9b5","#89a9ab","#cedbd2");
        const hill=[[0,h*.76],[w*.14,h*.70],[w*.29,h*.74],[w*.49,h*.83],[w*.64,h*.77],[w*.84,h*.67],[w,h*.72],[w,h],[0,h]];
        shape(hill,"#a0bd9b");
        for(let i=0;i<w;i+=4){const y=h*(.77+.052*Math.sin(i/w*7-1));pine(i,y,.27+random()*.23,"#92b29b","#8aa995");}
        shape([[0,h*.83],[w*.22,h*.78],[w*.45,h*.86],[w*.67,h*.84],[w*.87,h*.78],[w,h*.81],[w,h],[0,h]],"#b6cc91");
        shape([[0,h*.91],[w*.15,h*.87],[w*.37,h*.9],[w*.65,h*.93],[w*.85,h*.87],[w,h*.84],[w,h],[0,h]],"#a4bc85");
        for(let i=0;i<20;i++){const x=random()*w;rect(x,h*(.93+random()*.07),2,1,"#dce4a5");}
        for(const [x,y,s] of [[.025,.88,1.6],[.085,.88,.82],[.145,.85,.52],[.88,.86,.82],[.95,.87,1.35],[.99,.86,1.85],[.04,1.01,1.8],[.93,1.04,1.6]]){
          pine(w*x,h*y,s,"#658f7a","#567b71");
        }
      }
    }
  };

  window.paintPlatform = (canvas, biome = "meadow", level = 1) => {
    const w=320,h=16;
    const {rect,shape}=surface(canvas,w,h);
    const random=seedRandom((Number(level)||1)*3187);
    if(biome === "observatory"){
      rect(3,2,w-6,10,"#686781");rect(5,4,w-10,5,"#9b9bad");rect(4,1,w-8,2,"#d7ceb4");
      rect(6,3,w-12,1,"#aeaaab");
      for(let x=7;x<w-7;x+=17){rect(x,4,1,4,"#808398");rect(x+8,9,1,2,"#998d9e");}
      for(let x=8;x<w-10;x+=31){
        rect(x,12,12,1,"#5b5e7a");rect(x+2,13,8,2,"#76778b");rect(x+3,15,5,1,"#63647d");
        rect(x+2,10,8,1,"#d4b581");
      }
      return;
    }
    const cloud=biome==="cloud";
    const p=cloud?["#d5d7ef","#adaaca","#877eab","#bab0d0","#ece9f3","#b2d0c2"]:["#a4ce79","#6b9b62","#796d65","#a59074","#d0df90","#8a795f"];
    rect(3,2,w-6,6,p[2]);
    for(let x=4;x<w-5;){
      const width=Math.min(8+Math.round(random()*13),w-4-x), bottom=8+Math.round(random()*6);
      shape([[x,5],[x+width,5],[x+width,bottom-2],[x+width*.72,bottom],[x+width*.44,bottom+1],[x+width*.3,bottom-1],[x,bottom-1]],p[2]);
      shape([[x+1,5],[x+width*.77,5],[x+width*.6,bottom-3],[x+width*.28,bottom-1],[x+1,bottom-2]],p[3]);
      rect(x+2,5,Math.max(1,width*.28),1,p[5]);x+=width;
    }
    rect(1,1,w-2,3,p[1]);rect(3,0,w-6,1,p[4]);rect(2,1,w-4,2,p[0]);
    for(let x=4;x<w-10;x+=8+Math.round(random()*9)){
      const width=3+Math.round(random()*5);
      rect(x,3,width,1,p[0]);rect(x+1,4,width-1,1,p[1]);
      if(random()>.55)rect(x+3,5,2,2,p[1]);
      if(random()>.45)rect(x+3,1,3,1,p[4]);
    }
  };
})();

const reelPatterns = {
    0:['  xxxx',' xx  xx',' xx  xx',' xx  xx',' xx  xx',' xx  xx','  xxxx'],
    1:['   xx','  xxx','   xx','   xx','   xx','   xx',' xxxxxx'],
    2:['  xxxx',' xx  xx','     xx','    xx','   xx','  xx',' xxxxxx'],
    heart:[' xx  xx ','xxxxxxxx','xxxxxxxx',' xxxxxx ','  xxxx  ','   xx   '],
    bomb: ['      yy','    yy  ','   xx   ','  xxxx  ',' xxxxxx ',' xxxxxx ','  xxxx  ']
  };

const reelStrip = [0,1,2,'heart','bomb'];
// Reel positions are measured in symbols. Integer positions land on the payline.
function paintMachine(reels, elapsed = -1, positions = reels.map(symbol=>reelStrip.indexOf(symbol))) {
  const ctx=document.getElementById('machine').getContext('2d');
  ctx.clearRect(0,0,94,112);
  function block(x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(x,y,w,h);}
  const ink='#343443', brass='#ffca65', rose='#df785b';
  const lever=elapsed>=0 && elapsed<300?47:25;
  block(76,54,11,7,ink);block(82,lever+4,5,54-lever,ink);
  block(83,lever+4,2,51-lever,'#b7c8c4');block(79,lever,11,8,ink);
  block(80,lever-2,9,8,'#bf4545');block(82,lever,3,2,'#ffbf99');
  block(7,12,69,91,ink);block(4,16,75,80,ink);
  block(7,16,69,79,'#a74d49');block(9,15,64,77,rose);
  block(12,6,57,15,ink);block(17,2,47,15,ink);block(14,9,53,10,brass);
  block(19,5,43,9,'#f79a4f');block(18,11,45,4,'#773f43');
  for(let i=0;i<8;i++)block(19+i*6,12,2,2,(i+Math.floor(Math.max(0,elapsed)/120))%2?'#fff6b7':brass);
  block(9,23,64,48,ink);block(11,25,60,44,'#98785b');
  positions.forEach((position,i)=>{
    const x=12+i*20, center=47, pitch=21, whole=Math.floor(position);
    block(x,26,17,42,'#fff8dc');
    ctx.save();ctx.beginPath();ctx.rect(x,26,17,42);ctx.clip();
    for(let offset=-1;offset<=2;offset++){
      const index=whole+offset, symbol=reelStrip[(index%5+5)%5];
      const y=Math.round(center+(index-position)*pitch)-7;
      const color={heart:'#d8505b',bomb:ink}[symbol]||'#255844';
      reelPatterns[symbol].forEach((line,row)=>[...line].forEach((c,col)=>{
        if(c!==' ')block(x+col*2,y+row*2,2,2,c==='y'?'#ed963e':color);
      }));
    }
    ctx.restore();block(x,26,17,10,'#73553e44');block(x,58,17,10,'#73553e44');
  });
  for(const x of [6,70]){block(x,44,5,5,brass);block(x+1,43,3,7,brass);}
  block(9,74,63,4,brass);block(13,81,55,13,'#773f43');
  block(15,83,51,8,'#495953');block(22,85,37,3,ink);
  block(7,97,68,8,ink);block(10,98,62,4,'#789584');
  block(12,105,11,5,ink);block(59,105,11,5,ink);
}

function paintGameOver(canvas) {
  const glyphs = {
    G: ['01111','11000','11000','11011','11001','11001','01111'],
    A: ['01110','11001','11001','11111','11001','11001','11001'],
    M: ['10001','11011','11111','10101','10001','10001','10001'],
    E: ['11111','11000','11000','11110','11000','11000','11111'],
    O: ['01110','11001','11001','11001','11001','11001','01110'],
    V: ['11001','11001','11001','11001','11001','01010','00100'],
    R: ['11110','11001','11001','11110','11100','11010','11001']
  };
  const ctx = canvas.getContext('2d');
  const cells = [];
  let cursor = 1;
  for (const letter of 'GAME OVER') {
    if (letter === ' ') {
      cursor += 9;
      continue;
    }
    const rows = glyphs[letter];
    rows.forEach((line, row) => {
      for (let col = 0; col < line.length; col++) {
        if (line[col] === '1') {
          cells.push({x:cursor + col * 3, y:1 + row * 3, top:rows[row-1]?.[col] !== '1'});
        }
      }
    });
    cursor += 18;
  }
  // Layer the shadow, outline and face so adjoining pixels share one edge.
  ctx.fillStyle = '#48243a';
  for (const {x,y} of cells) ctx.fillRect(x, y+1, 5, 5);
  ctx.fillStyle = '#642339';
  for (const {x,y} of cells) ctx.fillRect(x-1, y-1, 5, 5);
  for (const {x,y,top} of cells) {
    ctx.fillStyle = y < 10 ? '#ff685b' : y < 19 ? '#e6404a' : '#bc2e48';
    ctx.fillRect(x, y, 3, 3);
    if (top) {
      ctx.fillStyle = '#ffbc88';
      ctx.fillRect(x, y, 3, 1);
    }
  }
}

function paintBoardBomb(canvas){
  canvas.width=12;canvas.height=13;
  const ctx=canvas.getContext('2d');
  const colors={d:'#282638',b:'#46506a',h:'#a9c7d9',w:'#fff8ce',r:'#df4c33',y:'#ffd159'};
  const rows=[
    '         r  ','        ryr ','       dywyr','     ddd r  ',
    '    dddd    ','   dbbbbd   ','  dwhbbbbd  ',' dhhbbbbbbd ',
    ' dbbbbbbbdd ',' dbbbbbbddd ','  dbbbbddd  ','   dddddd   '
  ];
  rows.forEach((row,y)=>[...row].forEach((pixel,x)=>{
    if(colors[pixel]){ctx.fillStyle=colors[pixel];ctx.fillRect(x,y,1,1);}
  }));
}

function paintClub(canvas) {
  const ctx=canvas.getContext('2d');
  const ink='#263443';
  function box(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function stamp(x,y,rows,palette){
    rows.forEach((row,j)=>[...row].forEach((c,i)=>{
      if(palette[c])box(x+i,y+j,1,1,palette[c]);
    }));
  }
  box(0,0,132,54,'#b9dcc6');
  box(8,3,116,35,'#805541');box(9,4,114,32,'#dbab71');box(11,6,110,28,'#366860');
  box(10,34,112,2,'#efc58d');box(100,33,6,1,'#fff6dd');
  for(const [x,y] of [[19,14],[44,21],[83,12],[114,20],[52,10]]){
    box(x-2,y,5,1,'#a9d5b1');box(x,y-2,1,5,'#d8e8b2');
  }
  stamp(61,7,['    y    ','  y   y  ','   www   ',' ywwwwwy ','  wwyww  ','   wyw   ','   www   ','   ddd   ','    d    '],{w:'#ffe082',y:'#fffbc6',d:'#8bbab4'});
  function student(x,hair,shirt,style){
    if(style==='bun'){box(x+2,16,8,7,ink);box(x+3,17,6,5,hair);}
    if(style==='long')box(x,24,17,14,hair);
    if(style==='glasses'){
      box(x,24,17,10,ink);
      box(x+1,24,15,9,hair);
      box(x-1,31,19,2,ink);
    }
    stamp(x,20,[
      '    ddddddddd    ','  ddhhhhhhhhhdd  ',' dhhhhhhhhhhhhhd ',
      ' dhhhhhhhhhhhhhd ',' dhhhhhhhhhhhhhd ',' dhhhhhhphhhhhhd ',
      ' dhhhpppppphhhhd ',' dhppppppppppphd ',' dpppddpppddpppd ',
      ' dpppddpppddpppd ',' dprrppppppprrpd ','  dppppdddppppd  ',
      '   ddpppppppdd   ','    dddrrrddd    ','   dwwdpppdwwd   ',
      '  dwwwdsssdwwwd  ',' dwwwwdsssdwwwwd ',' dwwcwdsssdwcwwd ',
      ' dwwcwdsssdwcwwd ',' dwwcwdsssdwcwwd ',' dppcwdsssdwcppd '
    ],{d:ink,h:hair,p:'#ffd1a3',r:'#e99278',w:'#fff9e9',s:shirt,c:'#9dc4ce'});
    if(style==='glasses'){
      box(x+3,24,3,1,'#79dacf');
      box(x+4,23,2,1,'#b2f2dd');
      for(const offset of [3,9]){
        box(x+offset,27,5,1,ink);box(x+offset,30,5,1,ink);
        box(x+offset,28,1,2,ink);box(x+offset+4,28,1,2,ink);
      }
      box(x+8,28,1,1,ink);
    }
    if(style==='long')box(x+12,25,3,2,'#ffbb59');
  }
  student(25,'#784737','#e57c50','bun');
  student(57,'#363145','#4c93bb','glasses');
  student(89,'#493946','#67ac86','long');
  box(0,41,132,13,'#a9714f');box(0,41,132,5,'#ebbc7a');
  box(0,46,132,2,'#684735');box(0,49,132,1,'#c88a5f');
  for(const [x,color] of [[12,'#6ac9ba'],[46,'#b69bfb'],[78,'#ed8693']]){
    stamp(x,34,['   dddd   ','   dwwd   ','   dwwd   ','  dwwwwd  ','  dwccwd  ',' dwccccwd ','dwccccccwd','dwwcccccwd',' dddddddd '],{d:ink,w:'#e6fbef',c:color});
    box(x+3,30,2,2,color);box(x+6,27,1,1,'#fffda7');
  }
  box(111,40,13,3,'#46798f');box(112,41,11,1,'#fffbea');
  box(113,37,11,3,'#b55248');box(114,38,9,1,'#fffbea');
}
