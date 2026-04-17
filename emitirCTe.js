const nsAPI = require('./ns_modules/cte_module/emissao/emitirSincrono')
const cteJSON = require('./CTeSimp.json')

var retorno = nsAPI.emitirCTeSincrono(cteJSON, "2", "XP", "07364617000135", "./notas")
retorno.then(()=>console.log(retorno))