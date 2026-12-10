import{s}from"./supabase-ucA9FNFI.js";import{i as F,c as Q,s as X,b as Z,d as W,p as A,g as q,e as K,r as C,f as Y,a as ee,o as te,t as I}from"./notifications-DXKXPiZF.js";import"./vendor-supabase-BOW4BBNt.js";function oe(e){return e?String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;"):""}const ae=e=>{const t=e.data_hora_inicio.split("T")[1].substring(0,5),o=oe(e.cliente_nome_manual)||"Sem nome";let a="bg-blue-500",n="bg-blue-400/10 text-blue-400",i="AGENDADO";const l=new Date,c=e.data_hora_fim?new Date(e.data_hora_fim):null;c&&l>c&&e.status!=="cancelado"?(a="bg-red-500",n="bg-red-500/10 text-red-500",i="FINALIZADO"):e.cliente_fixo_id?(a="bg-yellow-500",n="bg-yellow-400/10 text-yellow-400",i="CLIENTE FIXO"):e.status==="concluido"?(a="bg-emerald-500",n="bg-emerald-400/10 text-emerald-400",i="CONCLUÍDO"):e.status==="atrasado"?(a="bg-red-600",n="bg-red-500/10 text-red-500",i="ATRASADO"):e.status==="conflito"&&(a="bg-orange-600",n="bg-orange-500/20 text-orange-500",i="CONFLITO");const r=e.status==="conflito";return`
        <div id="card-${e.id}" class="relative group animate-fade-in ${e.cliente_fixo_id?"opacity-90":""} ${r?"border-2 border-orange-500/50 rounded-[2rem]":""}">
            <div class="absolute -left-1 top-4 bottom-4 w-1 ${a} rounded-full shadow-lg"></div>
            <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
                <div class="flex items-center gap-5">
                    <div class="flex flex-col items-center min-w-[50px]">
                        <span class="text-xl font-black text-white">${t}</span>
                         <span class="text-[8px] font-bold ${n} px-2 py-0.5 rounded-full uppercase">
                            ${i}
                        </span>
                    </div>
                    <div class="w-[1px] h-10 bg-white/10"></div>
                    <div>
                        <h3 class="font-bold ${r?"text-orange-400":"text-slate-100"} text-lg">${o}</h3>
                        <p class="text-xs text-slate-500 font-medium">${e.servicos?`${e.servicos.nome} • ${e.servicos.duracao_minutos}min`:'<span class="text-orange-500/80 italic">Bloqueio / Sem Serviço</span>'}${r?" • ⚠️ CONFLITO":""}</p>
                        ${r?`
                            <button onclick="resolverConflito('${e.cliente_fixo_id}')" class="mt-2 text-[10px] bg-orange-500/10 text-orange-400 border border-orange-500/20 px-3 py-1 rounded-lg font-bold hover:bg-orange-500/20 transition-all">
                                RE-SINCRONIZAR FIXO
                            </button>
                        `:""}
                    </div>
                </div>

                <div class="flex gap-2">
                    ${e.cliente_fixo_id?`
                    <div class="p-3 text-yellow-500/50 italic text-[10px] font-medium">Recorrente</div>
                    `:`
                    <button 
                        onclick="editarAgendamento('${e.id}')" 
                        class="p-3 hover:bg-blue-500/20 text-slate-500 hover:text-blue-400 transition-all rounded-2xl border border-transparent hover:border-blue-500/30"
                        title="Editar Agendamento"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                    <button 
                        onclick="deletarAgendamento('${e.id}')" 
                        class="p-3 hover:bg-red-500/20 text-slate-500 hover:text-red-500 transition-all rounded-2xl border border-transparent hover:border-red-500/30"
                        title="Excluir Agendamento"
                    >
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                    `}
                </div>
            </div>
        </div>
    `};function ne(e){return e?String(e).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#039;"):""}function ie(e){document.getElementById("secao-agenda")?.classList.add("hidden"),document.getElementById("secao-fixos")?.classList.add("hidden"),document.getElementById("secao-ajustes")?.classList.add("hidden");const t={agenda:document.getElementById("nav-agenda"),fixos:document.getElementById("nav-fixos"),ajustes:document.getElementById("nav-ajustes")};Object.values(t).forEach(o=>{o&&(o.classList.remove("text-yellow-500","bg-yellow-500/10"),o.classList.add("text-slate-500"))}),e==="agenda"?(document.getElementById("secao-agenda")?.classList.remove("hidden"),t.agenda?.classList.add("text-yellow-500","bg-yellow-500/10"),t.agenda?.classList.remove("text-slate-500")):e==="fixos"?(document.getElementById("secao-fixos")?.classList.remove("hidden"),t.fixos?.classList.add("text-yellow-500","bg-yellow-500/10"),t.fixos?.classList.remove("text-slate-500"),M()):e==="ajustes"&&(document.getElementById("secao-ajustes")?.classList.remove("hidden"),t.ajustes?.classList.add("text-yellow-500","bg-yellow-500/10"),t.ajustes?.classList.remove("text-slate-500"),T(),fe())}async function M(){const e=document.getElementById("lista-fixos");if(!e)return;e.innerHTML='<p class="text-center text-slate-500 py-10">Carregando...</p>';const{data:t,error:o}=await s.from("clientes").select(`
            *,
            servicos ( nome, duracao_minutos )
        `).eq("eh_fixo",!0).order("dia_semana_reservado",{ascending:!0});if(o){e.innerHTML='<p class="text-center text-red-500 py-10">Erro ao carregar</p>';return}if(!t||t.length===0){e.innerHTML='<p class="text-center text-slate-500 py-10">Nenhum cliente fixo cadastrado</p>';return}const a=["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"];e.innerHTML=t.map(n=>`
        <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between">
            <div>
                <h3 class="font-bold text-white text-lg">${ne(n.nome)}</h3>
                <p class="text-xs text-slate-500">${a[n.dia_semana_reservado]} às ${n.horario_fixo_reservado}</p>
                <p class="text-xs text-yellow-500/80 mt-1 flex items-center gap-1">
                    <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
                    ${n.servicos?.nome||"Serviço não encontrado"} (${n.servicos?.duracao_minutos||30}min)
                </p>
            </div>
            <div class="flex gap-2">
                <button onclick="editarClienteFixo('${n.id}')" class="p-2 bg-blue-500/10 text-blue-400 rounded-xl hover:bg-blue-500/20">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                    </svg>
                </button>
                <button onclick="deletarClienteFixo('${n.id}')" class="p-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                    </svg>
                </button>
            </div>
        </div>
    `).join("")}async function O(e,t=null){const o=document.getElementById(e);if(o)try{const a=await q();o.innerHTML='<option value="">Selecione um serviço...</option>'+a.map(n=>`<option value="${n.id}" ${n.id===t?"selected":""}>${n.nome} (${n.duracao_minutos}min)</option>`).join("")}catch{o.innerHTML='<option value="">Erro ao carregar</option>'}}function N(e=!1){const t=document.getElementById("modal-fixo");t&&t.classList.remove("hidden");const o=document.getElementById("fixo-servico"),a=e?o.value:null;O("fixo-servico",a),e||(document.getElementById("form-fixo")?.reset(),document.getElementById("fixo-id").value="")}function z(){document.getElementById("modal-fixo")?.classList.add("hidden")}async function re(e){e.preventDefault();const t=document.getElementById("fixo-id").value,o=document.getElementById("fixo-nome").value,a=document.getElementById("fixo-servico").value,n=parseInt(document.getElementById("fixo-dia").value),i=document.getElementById("fixo-hora").value;if(!a)return alert("Selecione um serviço");const{data:l}=await s.from("clientes").select("id, nome").eq("eh_fixo",!0).eq("dia_semana_reservado",n).eq("horario_fixo_reservado",i),c=l?.find(r=>r.id!==t);if(c){alert(`❌ HORÁRIO INDISPONÍVEL!

Este horário já está reservado para o cliente fixo: ${c.nome}.`);return}const m={nome:o,servico_id:a,whatsapp:"",eh_fixo:!0,dia_semana_reservado:n,horario_fixo_reservado:i};try{let r=t;if(t){const{error:d}=await s.from("clientes").update(m).eq("id",t);if(d)throw d}else{const{data:d,error:u}=await s.from("clientes").insert([m]).select("id").single();if(u)throw u;r=d.id}await k(r,m),alert("✅ Cliente fixo e recorrências sincronizados com sucesso!"),z(),M()}catch(r){alert("Erro ao salvar: "+r.message)}}async function k(e,t){const o=new Date().toLocaleDateString("sv-SE"),a=new Date;a.setDate(a.getDate()+90);const n=a.toLocaleDateString("sv-SE");await s.from("agendamentos").delete().eq("cliente_fixo_id",e).gte("data_hora_inicio",`${o}T00:00:00`);const{data:i}=await s.from("servicos").select("duracao_minutos").eq("id",t.servico_id).single();if(!i)return;const{data:l}=await s.from("agendamentos").select("data_hora_inicio, data_hora_fim").is("cliente_fixo_id",null).gte("data_hora_inicio",`${o}T00:00:00`).lte("data_hora_inicio",`${n}T23:59:59`),c=[],m=new Date;let r=0;for(let d=0;d<90;d++){const u=new Date;if(u.setDate(m.getDate()+d),u.getDay()===t.dia_semana_reservado){const f=`${u.toLocaleDateString("sv-SE")}T${t.horario_fixo_reservado.substring(0,5)}:00`,x=new Date(f).getTime(),g=x+i.duracao_minutos*6e4,v=new Date(g).toLocaleString("sv-SE").replace(" ","T").replace(",","");if(l?.some(w=>{const _=new Date(w.data_hora_inicio).getTime(),h=new Date(w.data_hora_fim).getTime();return x<h&&g>_})){r++,c.push({cliente_nome_manual:t.nome,servico_id:t.servico_id,data_hora_inicio:f,data_hora_fim:v,status:"conflito",cliente_fixo_id:e});continue}c.push({cliente_nome_manual:t.nome,servico_id:t.servico_id,data_hora_inicio:f,data_hora_fim:v,status:"agendado",cliente_fixo_id:e})}}c.length>0&&await s.from("agendamentos").insert(c),r>0&&await R("WARN","Sincronização de Recorrências",`Cliente: ${t.nome} teve ${r} conflitos de horário gerados para aviso visual.`)}async function R(e,t,o,a={}){try{await s.from("logs_sistema").insert([{nivel:e,acao:t,mensagem:o,metadados:a}])}catch{}}async function se(e){const{data:t}=await s.from("clientes").select("*").eq("id",e).single();t&&(await k(e,t),alert("🔄 Sincronização processada. Se os conflitos foram removidos, a agenda será atualizada."),window.location.reload())}async function de(){const{data:e}=await s.from("clientes").select("*").eq("eh_fixo",!0);if(!e)return;const t=new Date,o=new Date;o.setDate(t.getDate()+60);let a=0;for(const n of e){const{data:i}=await s.from("agendamentos").select("data_hora_inicio").eq("cliente_fixo_id",n.id).order("data_hora_inicio",{ascending:!1}).limit(1).single();(!i||new Date(i.data_hora_inicio)<o)&&(a++,await k(n.id,n))}a>0&&await R("INFO","Manutenção Autônoma",`Agenda renovada para ${a} clientes fixos.`)}async function ce(e){const{data:t,error:o}=await s.from("clientes").select("*").eq("id",e).single();if(o||!t){alert("Erro ao carregar cliente");return}document.getElementById("fixo-id").value=t.id,document.getElementById("fixo-nome").value=t.nome;const a=document.getElementById("fixo-servico");a&&(a.value=t.servico_id||""),document.getElementById("fixo-dia").value=String(t.dia_semana_reservado),document.getElementById("fixo-hora").value=t.horario_fixo_reservado,O("fixo-servico",t.servico_id);const n=document.getElementById("modal-fixo");n&&n.classList.remove("hidden")}async function le(e){if(!confirm(`Tem certeza que deseja remover este cliente fixo?

Isso também apagará todos os agendamentos futuros dele.`))return;const{error:t}=await s.from("clientes").delete().eq("id",e);if(t){alert("Erro ao deletar: "+t.message);return}alert("Cliente e recorrências removidos com sucesso!"),M()}async function T(){const e=document.getElementById("lista-servicos");if(e){e.innerHTML=`
        <div class="flex flex-col items-center justify-center py-10 opacity-50">
            <div class="w-6 h-6 border-2 border-yellow-500 border-t-transparent rounded-full animate-spin mb-2"></div>
            <p class="text-sm text-slate-400">Carregando serviços...</p>
        </div>
    `;try{const t=await W();if(t.length===0){e.innerHTML='<p class="text-center text-slate-500 py-10">Nenhum serviço cadastrado</p>';return}e.innerHTML=t.map(o=>`
            <div class="bg-zinc-900/40 border border-white/5 p-5 rounded-3xl flex items-center justify-between ${o.ativo?"":"opacity-50"}">
                <div class="flex-1">
                    <div class="flex items-center gap-3">
                        <h3 class="font-bold text-white text-lg">${o.nome}</h3>
                        ${o.ativo?"":'<span class="text-xs bg-red-500/20 text-red-400 px-2 py-0.5 rounded">Inativo</span>'}
                    </div>
                    <p class="text-xs text-slate-500 mt-1">${o.duracao_minutos} minutos</p>
                    ${o.descricao?`<p class="text-xs text-slate-600 mt-1">${o.descricao}</p>`:""}
                </div>
                <div class="flex gap-2">
                    <button onclick="deletarServico('${o.id}')" 
                        class="p-2 bg-red-500/10 text-red-400 rounded-xl hover:bg-red-500/20 transition-all"
                        title="Excluir Serviço">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path>
                        </svg>
                    </button>
                    <button onclick="editarServico('${o.id}')" class="p-2 bg-blue-500/10 text-blue-400 rounded-xl hover:bg-blue-500/20">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path>
                        </svg>
                    </button>
                </div>
            </div>
        `).join("")}catch{e.innerHTML='<p class="text-center text-red-500 py-10">Erro ao carregar serviços</p>'}}}function P(e=!1){const t=document.getElementById("modal-servico");t&&t.classList.remove("hidden"),e||(document.getElementById("form-servico")?.reset(),document.getElementById("servico-id").value="")}function V(){document.getElementById("modal-servico")?.classList.add("hidden")}async function me(e){e.preventDefault();const t=document.getElementById("servico-id").value,o=document.getElementById("servico-nome").value.trim(),a=document.getElementById("servico-duracao").value,n=document.getElementById("servico-descricao").value.trim();if(!o){alert("❌ Por favor, preencha o nome do serviço.");return}const i=parseInt(a);if(isNaN(i)||i<=0){alert("❌ Por favor, informe uma duração válida (número maior que zero).");return}const l={nome:o,duracao_minutos:i,descricao:n||null,ativo:!0};try{if(t){const{error:c}=await s.from("servicos").update(l).eq("id",t);if(c)throw c;alert(`✅ Serviço atualizado com sucesso!

⚠️ Nota: Agendamentos já existentes mantêm a duração original. Apenas novos agendamentos usarão a nova duração.`)}else{const{error:c}=await s.from("servicos").insert([l]);if(c)throw c;alert(`✅ Novo serviço criado com sucesso!

O serviço já está disponível para agendamentos.`)}F(),V(),T()}catch(c){alert(`❌ Erro ao salvar serviço:

`+(c.message||"Erro desconhecido"))}}async function ue(e){const{data:t,error:o}=await s.from("servicos").select("*").eq("id",e).single();if(o||!t){alert("Erro ao carregar serviço");return}document.getElementById("servico-id").value=t.id,document.getElementById("servico-nome").value=t.nome,document.getElementById("servico-duracao").value=t.duracao_minutos,document.getElementById("servico-descricao").value=t.descricao||"",P(!0)}async function ge(e){if(!confirm(`Tem certeza que deseja EXCLUIR este serviço permanentemente?

Isso pode afetar históricos de agendamentos que utilizaram este serviço.`))return;const{error:t}=await s.from("servicos").delete().eq("id",e);if(t){alert("Erro ao excluir: "+t.message);return}F(),alert("✅ Serviço removido do sistema!"),T()}async function fe(){await A()}function ve(){const e=document.getElementById("form-fixo");e&&e.addEventListener("submit",re);const t=document.getElementById("form-servico");t&&t.addEventListener("submit",me);const o=document.getElementById("btn-salvar-horarios");o&&o.addEventListener("click",async()=>{try{const a=await Q(),n={semana:{abertura:document.getElementById("seg-sex-abertura").value,fechamento:document.getElementById("seg-sex-fechamento").value},sabado:{abertura:document.getElementById("sab-abertura").value,fechamento:document.getElementById("sab-fechamento").value},almocoAtivo:document.getElementById("almoco-ativo").checked,almocoInicio:document.getElementById("almoco-inicio").value,almocoFim:document.getElementById("almoco-fim").value,datasFechadas:a.datasFechadas};await X(n),alert("✅ Horários de funcionamento salvos e sincronizados com sucesso!")}catch(a){alert("❌ Erro ao salvar horários: "+a.message)}}),document.getElementById("almoco-ativo")?.addEventListener("change",a=>{const n=a.target.checked,i=document.getElementById("almoco-config");i&&(n?i.classList.remove("hidden"):i.classList.add("hidden"))}),document.getElementById("btn-add-data-fechada")?.addEventListener("click",()=>{const a=document.getElementById("nova-data-fechada");a.value?(Z(a.value),a.value=""):alert("Selecione uma data para bloquear.")})}const B=new Set;let j=!1;function he(){s.channel("agendamentos_admin").on("postgres_changes",{event:"*",schema:"public",table:"agendamentos"},e=>{b()}).subscribe()}async function b(){const e=document.getElementById("agenda-container");if(!e)return;e.innerHTML=`
        <h2 class="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Próximos Agendamentos</h2>
        <div class="flex flex-col items-center justify-center py-20 opacity-30 animate-pulse">
            <p class="text-sm font-medium">Carregando...</p>
        </div>
    `;const t=new Date,o=t.toLocaleDateString("sv-SE"),a=new Date;a.setDate(t.getDate()+30);const n=a.toLocaleDateString("sv-SE"),{data:i,error:l}=await s.from("agendamentos").select(`
            id, 
            cliente_nome_manual, 
            data_hora_inicio, 
            data_hora_fim,
            status,
            cliente_fixo_id,
            servicos ( nome, duracao_minutos )
        `).gte("data_hora_inicio",`${o}T00:00:00`).lte("data_hora_inicio",`${n}T23:59:59`).neq("status","cancelado").order("data_hora_inicio",{ascending:!0});if(l){e.innerHTML='<p class="text-red-500 text-center py-10">Erro ao carregar agenda.</p>';return}if(e.innerHTML='<h2 class="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] ml-1">Próximos Agendamentos</h2>',!i||i.length===0){e.innerHTML+='<p class="text-center py-10 opacity-40">Nenhum agendamento para os próximos dias.</p>';return}const c=_e(i);let m="";const r=!j;j=!0,Object.entries(c).forEach(([d,u],y)=>{const f=new Date(`${d}T12:00:00`),x=Ee(f),g=Ie(f),v=u.length,p=d===o,w=r?y===0:B.has(d);r&&y===0&&B.add(d),m+=`
            <div class="mb-4 animate-in slide-in-from-bottom-2 duration-300" style="animation-delay: ${y*50}ms">
                <button 
                    onclick="toggleGrupoData('grupo-${d}')" 
                    class="w-full bg-zinc-900/60 border border-white/10 rounded-2xl p-4 flex items-center justify-between hover:border-yellow-500/30 transition-all group">
                    <div class="flex items-center gap-3">
                        <div class="p-2 ${p?"bg-yellow-500/20":"bg-blue-500/10"} rounded-xl">
                            <svg class="w-5 h-5 ${p?"text-yellow-500":"text-blue-400"}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"></path>
                            </svg>
                        </div>
                        <div class="text-left">
                            <h3 class="font-bold text-white text-base flex items-center gap-2">
                                ${g}, ${x}
                                ${p?'<span class="text-[10px] px-2 py-0.5 bg-yellow-500/20 text-yellow-500 rounded-full">HOJE</span>':""}
                            </h3>
                            <p class="text-xs text-slate-500 mt-0.5">${v} agendamento${v>1?"s":""}</p>
                        </div>
                    </div>
                    <svg id="icone-${d}" class="w-5 h-5 text-slate-400 transition-transform ${w?"":"rotate-180"}" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path>
                    </svg>
                </button>
                <div id="grupo-${d}" class="mt-3 space-y-3 ${w?"":"hidden"}">
                    ${u.map(_=>ae(_)).join("")}
                </div>
            </div>
        `}),e.innerHTML+=m}async function H(e=null){const t=document.getElementById("modal-novo"),o=document.getElementById("servico-select"),a=document.getElementById("input-data"),n=document.getElementById("input-nome"),i=document.getElementById("input-hora"),l=t?.querySelector("h2"),c=t?.querySelector('button[type="submit"]'),m=document.getElementById("agendamento-id");if(a){const r=new Date().toLocaleDateString("sv-SE");a.setAttribute("min",r),a.value||(a.value=r)}if(o&&o.options.length===0)try{const r=await q();o.innerHTML=r.map(d=>`<option value="${d.id}">${d.nome} (${d.duracao_minutos}min)</option>`).join("")}catch{}if(e){const{data:r,error:d}=await s.from("agendamentos").select(`
                id,
                cliente_nome_manual,
                servico_id,
                data_hora_inicio,
                servicos ( id, nome, duracao_minutos )
            `).eq("id",e).single();if(d||!r){alert("Erro ao carregar agendamento");return}m&&(m.value=r.id),n&&(n.value=r.cliente_nome_manual),o&&(o.value=r.servico_id);const u=r.data_hora_inicio.split("T");a&&(a.value=u[0]),await L(e),i&&(i.value=u[1].substring(0,5)),l&&(l.textContent="Editar Agendamento"),c&&(c.textContent="ATUALIZAR")}else m&&(m.value=""),l&&(l.textContent="Novo Horário"),c&&(c.textContent="CONFIRMAR");a?.addEventListener("change",()=>L(e)),o?.addEventListener("change",()=>L(e)),a?.value&&o?.value&&!e&&await L(),t&&(t.classList.remove("hidden"),t.style.display="flex")}async function L(e=null){const t=document.getElementById("input-data"),o=document.getElementById("servico-select"),a=document.getElementById("input-hora");if(!t?.value||!o?.value||!a)return;const n=t.value,i=o.value,l=new Date(`${n}T12:00:00`),[c,m,r]=await Promise.all([s.from("servicos").select("duracao_minutos").eq("id",i).single(),s.from("agendamentos").select("id, data_hora_inicio, data_hora_fim").filter("data_hora_inicio","gte",`${n}T00:00:00`).filter("data_hora_inicio","lte",`${n}T23:59:59`).neq("status","cancelado"),s.from("clientes").select("horario_fixo_reservado, servicos ( duracao_minutos )").eq("eh_fixo",!0).eq("dia_semana_reservado",l.getDay())]),d=c.data,u=m.data,y=r.data;if(!d)return;const f=await ee(n);if(f.length===0){const g=await te("",n);a.innerHTML=`<option value="">${g}</option>`;return}const x=f.filter(g=>{const v=I(g),p=v+d.duracao_minutos,w=u?.some(h=>{if(e&&h.id===e)return!1;const E=h.data_hora_inicio.split("T")[1].substring(0,5),S=h.data_hora_fim.split("T")[1].substring(0,5),$=I(E),J=I(S);return v<J&&p>$}),_=y?.some(h=>{if(!h.horario_fixo_reservado)return!1;const E=I(h.horario_fixo_reservado.substring(0,5)),S=h.servicos?.duracao_minutos||30,$=E+S;return v<$&&p>E});return!w&&!_});x.length===0?(a.innerHTML='<option value="">Sem horários disponíveis</option>',a.disabled=!0):(a.disabled=!1,a.innerHTML='<option value="">Selecione um horário</option>'+x.map(g=>`<option value="${g}">${g}</option>`).join(""))}async function xe(e){e.preventDefault();const t=document.getElementById("agendamento-id").value,o=document.getElementById("input-nome").value,a=document.getElementById("servico-select").value,n=document.getElementById("input-data").value,i=document.getElementById("input-hora").value;if(!i)return alert("Selecione um horário");const{data:l}=await s.from("servicos").select("duracao_minutos").eq("id",a).single();if(!l)return;const c=`${n}T${i}:00`,m=new Date(c).getTime()+l.duracao_minutos*6e4,r=new Date(m).toLocaleString("sv-SE").replace(" ","T");try{if(t){const{error:d}=await s.from("agendamentos").update({cliente_nome_manual:o,servico_id:a,data_hora_inicio:c,data_hora_fim:r}).eq("id",t);if(d)throw d}else{const{error:d}=await s.from("agendamentos").insert([{cliente_nome_manual:o,servico_id:a,data_hora_inicio:c,data_hora_fim:r,status:"agendado"}]);if(d)throw d}document.getElementById("form-agendamento").reset(),U(),b()}catch(d){alert("❌ Erro: "+d.message)}}async function pe(e){await H(e)}async function we(e){if(!confirm("Deseja realmente excluir este agendamento?"))return;const t=document.getElementById(`card-${e}`);try{t&&t.classList.add("animate-out");const{error:o}=await s.from("agendamentos").delete().eq("id",e);if(o)throw o;setTimeout(()=>b(),400)}catch{t&&t.classList.remove("animate-out"),alert("Erro ao excluir.")}}async function ye(){if(confirm("Deseja apagar o histórico de dias anteriores?")){const e=new Date;e.setHours(0,0,0,0);const{error:t}=await s.from("agendamentos").delete().lt("data_hora_inicio",e.toISOString());t?alert(t.message):window.location.reload()}}async function be(){const e=document.getElementById("new-password-admin").value;if(e.length<6)return alert("Mínimo 6 dígitos");const{error:t}=await s.auth.updateUser({password:e});t?alert(t.message):(alert("Senha alterada!"),document.getElementById("modal-config-admin")?.classList.add("hidden"))}function _e(e){const t={};return e.forEach(o=>{const a=o.data_hora_inicio.split("T")[0];t[a]||(t[a]=[]),t[a].push(o)}),t}function Ee(e){const t=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];return`${e.getDate()} de ${t[e.getMonth()]}`}function Ie(e){return["Domingo","Segunda","Terça","Quarta","Quinta","Sexta","Sábado"][e.getDay()]}function Le(e){const t=document.getElementById(e),o=document.getElementById("icone-"+e.replace("grupo-","")),a=e.replace("grupo-","");if(t&&o){const n=!t.classList.contains("hidden");t.classList.toggle("hidden"),o.classList.toggle("rotate-180"),n?B.delete(a):B.add(a)}}function U(){const e=document.getElementById("modal-novo");e&&(e.classList.add("hidden"),e.style.display="none")}window.toggleGrupoData=Le;window.handleAbrirModal=H;window.editarAgendamento=pe;window.fecharModalNovo=U;window.deletarAgendamento=we;let G="agenda";function Be(e){const t=document.getElementById("btn-flutuante");t&&(G=e,e==="agenda"?(t.classList.remove("hidden","blue-gradient"),t.classList.add("gold-gradient")):e==="fixos"?(t.classList.remove("hidden","gold-gradient"),t.classList.add("blue-gradient")):e==="ajustes"&&t.classList.add("hidden"))}function Se(){G==="fixos"?N():H()}window.navegar=e=>{ie(e),Be(e),e==="agenda"&&b()};window.handleBotaoFlutuante=Se;window.abrirModalFixo=N;window.fecharModalFixo=z;window.editarClienteFixo=ce;window.deletarClienteFixo=le;window.abrirModalServico=P;window.fecharModalServico=V;window.editarServico=ue;window.deletarServico=ge;window.resolverConflito=se;window.removerDataFechada=K;function $e(){const e=document.getElementById("sidebar"),t=document.getElementById("sidebar-overlay");if(!e||!t)return;!e.classList.contains("translate-x-full")?(e.classList.add("translate-x-full"),t.classList.add("hidden"),t.classList.add("opacity-0")):(e.classList.remove("translate-x-full"),t.classList.remove("hidden"),setTimeout(()=>t.classList.remove("opacity-0"),10))}async function D(){await s.auth.signOut(),window.location.href="/login.html"}window.toggleSidebar=$e;window.logout=D;document.addEventListener("DOMContentLoaded",async()=>{const{data:e}=await s.auth.getSession();if(!e.session){window.location.href="/login.html";return}document.body.classList.remove("opacity-0"),document.getElementById("form-agendamento")?.addEventListener("submit",xe),document.getElementById("btn-logout")?.addEventListener("click",D),document.getElementById("btn-logout-sidebar")?.addEventListener("click",D),document.getElementById("btn-clear-history")?.addEventListener("click",ye),document.getElementById("btn-save-password-admin")?.addEventListener("click",be),C(),document.getElementById("btn-activate-push")?.addEventListener("click",async()=>{await C();const t=await Y();if(t)try{const{data:{user:o}}=await s.auth.getUser();if(!o)throw new Error("Usuário não autenticado");const{error:a}=await s.from("push_subscriptions").insert({user_id:o.id,subscription:t});if(a&&a.code!=="23505")throw a;alert("✅ Notificações ativadas com sucesso neste dispositivo!")}catch(o){alert("Erro ao salvar inscrição de notificação: "+o.message)}}),ve(),await b(),he(),A(),de(),setInterval(()=>{b()},6e4)});
