// Original oscillator arrangements for the 47 effect names and 9 percussion choices.
// Each row has an exported id, Spanish menu label, step length in ms, waveform and Hz.
const effectBank=[
 ['hi','hola',110,'sine',523,659,784],
 ['bye','adiós',130,'sine',784,659,523,392],
 ['yeah','sí',85,'triangle',523,659,1047,1047],
 ['wow','guau',75,'sine',262,330,440,587,784,587,440],
 ['laugh','risa',85,'triangle',440,660,0,440,660,0,440,660],
 ['hum','mmm',180,'sine',196,220,196],
 ['sad','triste',260,'triangle',330,311,294,247],
 ['sigh','suspiro',110,'sine',392,370,349,330,311,294,277],
 ['annoyed','molesto',80,'square',165,156,165,156,165],
 ['angry','enfadado',55,'sawtooth',110,98,110,98,110,98,82],
 ['surprised','sorprendido',60,'triangle',330,659,1318,1568],
 ['yummy','sabroso',100,'sine',392,494,587,494,659],
 ['curious','curioso',100,'sine',440,0,587,698,831],
 ['embarrassed','avergonzado',105,'triangle',587,554,0,494,466,415],
 ['ready','preparado',125,'square',392,0,392,0,784],
 ['sprint','correr',45,'triangle',196,247,294,392,494,587,784,988],
 ['sleepy','soñoliento',250,'sine',392,330,294,262,0,196],
 ['meow','miau',85,'triangle',523,659,880,932,831,698,587],
 ['start','empezar',90,'triangle',262,392,523,784],
 ['switch','interruptor',32,'square',658,0,314],
 ['beeps','pitidos',95,'sine',1000,0,1000,0,1000],
 ['buzzing','zumbido',120,'sawtooth',124,125,124,125],
 ['jump','saltar',38,'square',330,392,466,554,659,784,932],
 ['level-up','subir de nivel',78,'square',392,523,659,784,1047,1319,1568],
 ['low-energy','batería baja',140,'triangle',440,0,330,0,220],
 ['prompt-tone','aviso',125,'sine',880,1175],
 ['right','derecha',115,'sine',659,988,1319],
 ['wrong','incorrecto',155,'square',245,164],
 ['ring','timbre',85,'sine',784,988,784,988,0,784,988,784,988],
 ['score','puntuación',58,'square',1319,1568,1976],
 ['wake','despertar',95,'triangle',523,784,0,523,784,0,1047],
 ['warning','advertencia',180,'square',740,554,740,554],
 ['metal-clash','choque de metales',47,'sawtooth',1760,2143,1403,983,687],
 ['glass-clink','brindar',86,'sine',2470,3100,2470],
 ['inflator','inflador',80,'sawtooth',110,125,150,180,210,270,330],
 ['running-water','agua corriendo',47,'sine',720,620,930,540,805,695,1070,660,877,760,932],
 ['clockwork','mecanismo de reloj',115,'square',400,0,590,0,400,0,590],
 ['click','clic',23,'triangle',900,270],
 ['current','corriente',65,'sawtooth',100,200,101,197,99,201],
 ['wood-hit','golpear madera',35,'triangle',380,191],
 ['iron','hierro',100,'triangle',1100,1418,925,720],
 ['drop','gota',44,'sine',1200,820,570],
 ['bubble','burbuja',37,'sine',480,640,880,1200],
 ['wave','ola',95,'sine',180,220,270,330,390,330,270,220,180],
 ['magic','magia',92,'sine',330,415,494,660,830,988,1319],
 ['spitfire','spitfire',38,'sawtooth',98,143,217,325,196,349,125,90],
 ['heartbeat','latido',105,'sine',82,95,0,0,0,82,95]
]
const drumBank=[
 ['snare','tambor de caja',185,2.39,'triangle'],
 ['bass-drum','bombo',65,1.66,'sine'],
 ['side-stick','golpe lateral',410,3.8,'square'],
 ['crash-cymbal','plato de batería',1350,1.41,'sawtooth'],
 ['open-hi-hat','charles abierto',1727,1.27,'square'],
 ['closed-hi-hat','charles cerrado',2074,1.71,'triangle'],
 ['tambourine','pandereta',991,1.7,'triangle'],
 ['hand-clap','palmada',345,3.1,'sawtooth'],
 ['claves','claves',835,1.93,'sine']
]
function soundPatch(bank,id){
 const normalized=id.replace(/\s+/g,'-')
 const patch=bank.find(row=>row[0]===normalized||row[1]===id)
 if(!patch)throw Error('Sonido desconocido en este proyecto')
 return patch
}
function drumScore(id,duration){
 const [name,,hz,harmonic,wave]=soundPatch(drumBank,id)
 const ms=name==='closed-hi-hat'?Math.min(duration,45):duration
 return [[0,hz,ms,wave],[0,hz*harmonic,Math.min(50,ms),'square']]
}
function effectScore(id,rate){
 const [,,step,wave,...notes]=soundPatch(effectBank,id)
 const ms=Math.round(step/rate)
 return notes.map((hz,i)=>[i*ms,hz,ms,wave]).filter(note=>note[1]>0)
}
