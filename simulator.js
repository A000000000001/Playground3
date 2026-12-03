(() => {
  const form = document.getElementById("simForm");
  const results = document.getElementById("results");
  const status = document.getElementById("status");
  const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
  const fmt = (n, digits = 1) => Number.isFinite(n) ? n.toLocaleString(undefined, { maximumFractionDigits: digits }) : "—";
  const duration = (seconds) => seconds < 60 ? `${fmt(seconds)}s` : seconds < 3600 ? `${fmt(seconds / 60)}m` : `${fmt(seconds / 3600)}h`;

  function rng(seed) {
    let x = seed >>> 0;
    return () => {
      x += 0x6D2B79F5;
      let t = x;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function readConfig() {
    const d = Object.fromEntries(new FormData(form).entries());
    const num = (key, fallback = 0) => Number.isFinite(Number(d[key])) ? Number(d[key]) : fallback;
    const level = key => Math.max(0, Math.floor(num(key)));
    return {
      realm: clamp(Math.floor(num("realm")), 0, 13), tier: clamp(Math.floor(num("tier")), 0, 2),
      demigodAdvances: clamp(level("demigodAdvances"), 0, 1_000_000_000),
      zone: Math.max(1, Math.floor(num("zone", 1))), qi: Math.max(0, num("qi")), 
      targetZone: Math.max(1, Math.floor(num("targetZone", 5))), runs: clamp(Math.floor(num("runs", 20)), 1, 100),
      maxSeconds: clamp(num("hours", 6), 0.1, 48) * 3600, seed: Math.floor(num("seed", 1)) >>> 0,
      atk: Math.max(1, num("atk", 25)), hp: Math.max(1, num("hp", 120)), aps: clamp(num("aps", 1), 0.05, 20),
      crit: clamp(num("crit"), 0, 100) / 100, critDmg: Math.max(100, num("critDamage", 200)),
      qiRate: Math.max(0, num("qiRate", 1)), gearAtk: Math.max(0, num("gearAtk")), gearHp: Math.max(0, num("gearHp")),
      gearSilver: Math.max(0, num("gearSilver")), petAtk: Math.max(0, num("petAtk")), petHp: Math.max(0, num("petHp")),
      reduction: clamp(num("reduction"), 0, 55) / 100, summon: d.summon === "on", gold: Math.max(0, num("gold")),
      method: clamp(level("method"), 0, 4), cycle: level("cycle"), resonance: level("resonance"), summonLevel: Math.max(1, level("summonLevel")),
      autoDeployPet: d.autoDeployPet === "on",
      training: ["trainAtk", "trainHp", "trainSpeed", "trainCrit", "trainQi"].map(level),
      goldTraining: ["goldAtk", "goldHp", "goldSpeed", "goldCrit", "goldQi"].map(level),
      perkAtk: level("perkAtk"), perkHp: level("perkHp"), perkQi: level("perkQi"), perkSilver: level("perkSilver"),
      meridianGovernor: num("meridianGovernor") > 0, meridianCrit: num("meridianCrit") > 0,
      meridianAtk: num("meridianAtk") > 0, meridianHp: num("meridianHp") > 0,
      meridianQi: num("meridianQi") > 0, meridianSpeed: num("meridianSpeed") > 0,
    };
  }

  function runJourney(c, runSeed) {
    const random = rng(runSeed);
    const trainingPerLevel = [5, 5, 0.01, 0.5, 1.8];
    const goldPerLevel = [0.125, 0.125, 0.05, 0.025, 0.09];
    const trainingEffect = i => c.training[i] * trainingPerLevel[i] * Math.pow(1.5, Math.floor(c.training[i] / 25));
    const goldEffect = i => c.goldTraining[i] * goldPerLevel[i] * Math.pow(1.5, Math.floor(c.goldTraining[i] / 25));
    let time = 0, realm = c.realm, tier = c.tier, demigodAdvances = c.demigodAdvances, zone = c.zone, stage = 1, qi = c.qi;
    let atkBonus = c.gearAtk + c.petAtk, hpBonus = c.gearHp + c.petHp, silverBonus = c.gearSilver;
    let gearHpBonus = c.gearHp;
    let atk = 0, hp = 0, maxHp = 0, silver = 0, gold = c.gold;
    let deaths = 0, enemies = 0, bossAttempts = 0, bossWins = 0, bossTimeTotal = 0;
    let clearedZone = zone - 1, highestStage = 0, gearGrowth = 0, petGrowth = 0;
    const zoneTimes = {}, realmTimes = {};
    let attackElapsed = 0, enemyAttackElapsed = 0;
    let nextHeal = 0.1;
    let bossRemaining = 30, bossElapsed = 0, bossCue = 3.2, finished = false;

    const realmMult = () => Math.pow(2, realm) * (1 + (realm >= 13 ? demigodAdvances * 0.26 : tier * 0.25));
    const methodAtk = ({ 1: 8, 2: 5, 3: 15, 4: 10 }[c.method] || 0);
    const methodHp = c.method === 0 ? 2 : c.method === 2 ? 12 : 0;
    const methodQi = c.method === 0 ? 0.05 : c.method === 4 ? 0.2 : 0;
    const critChance = () => clamp(c.crit * 100 + trainingEffect(3) + (c.method === 3 ? 8 : 0) + goldEffect(3) * 100, 0, 100) / 100;
    const finalCritChance = () => c.crit * 100 + trainingEffect(3) + (c.method === 3 ? 8 : 0) + goldEffect(3) * 100;
    const critDamage = () => (c.critDmg + Math.max(0, finalCritChance() - 100) * 0.5) / 100 * (c.meridianCrit ? 1.12 : 1);
    const attackRate = () => Math.max(0.05, c.aps + trainingEffect(2) + (c.method === 1 ? 0.04 : 0)) * (1 + goldEffect(2)) * (c.meridianSpeed ? 1.1 : 1);
    const qiPerSecond = () => (c.qiRate + trainingEffect(4)) * (1 + goldEffect(4)) * realmMult() * (1 + c.resonance * 0.1) * (1 + c.perkQi * 0.05) * (1 + methodQi) * (c.meridianQi ? 1.15 : 1);
    const updateStats = () => {
      const mult = realmMult();
      atk = (c.atk + realm * 32 + trainingEffect(0)) * mult * (1 + goldEffect(0)) * (1 + (atkBonus + methodAtk) / 100) * (1 + c.perkAtk * 0.05) * (c.meridianAtk ? 1.12 : 1);
      maxHp = (c.hp + realm * 140 + trainingEffect(1)) * mult * (1 + goldEffect(1)) * (1 + (hpBonus + methodHp) / 100) * (1 + c.perkHp * 0.05) * (c.meridianHp ? 1.12 : 1);
      hp = Math.min(maxHp, hp || maxHp);
    };
    const attackInterval = () => 1 / attackRate();
    const enemyInterval = () => stage === 50 ? 0.9 : Math.max(0.7, (1500 - Math.max(0, zone - 1) * 12) / 1000);
    const spawn = () => {
      const enemyRealm = Math.floor((zone - 1) / 10);
      return Math.floor((45 + zone * 25 + stage * 18) * zone * Math.pow(2, enemyRealm) * (stage === 50 ? 2.25 : 1) * (1 + c.cycle));
    };
    const recordBoss = won => {
      bossAttempts++; bossWins += won ? 1 : 0; bossTimeTotal += bossElapsed;
      bossElapsed = 0; bossRemaining = 30;
    };
    const rarityIndex = () => {
      const roll = random() * 100, bonus = summonLevel - 1;
      if (roll >= 99.5 - bonus * 0.3) return 7;
      if (roll >= 97 - bonus * 0.8) return 6;
      if (roll >= 93 - bonus * 0.8) return 5;
      if (roll >= 88 - bonus * 0.8) return 4;
      if (roll >= 76 - bonus * 1.5) return 3;
      if (roll >= 64 - bonus * 1.5) return 2;
      if (roll >= 34 - bonus) return 1;
      return 0;
    };
    const petCounts = Array(8).fill(0), gearItems = new Map();
    let activePet = null;
    let summonLevel = c.summonLevel, summonExp = 0;
    const petStars = count => count >= 9 ? 9 : count >= 7 ? 7 : count >= 5 ? 5 : count >= 3 ? 3 : 1;
    const petEffect = (index, deployed = false) => (index + 1) * (deployed ? 0.75 : 0.5) * (1 + (petStars(petCounts[index]) - 1) * 0.35);
    const petTotals = () => {
      let atk = 0, hp = 0;
      for (let i = 0; i < petCounts.length; i++) {
        if (!petCounts[i]) continue;
        const effect = petEffect(i);
        if ([0, 2, 4, 6, 7].includes(i)) atk += effect; else hp += effect;
      }
      if (activePet !== null && petCounts[activePet]) {
        const effect = petEffect(activePet, true);
        if ([0, 2, 4, 6, 7].includes(activePet)) atk += effect; else hp += effect;
      }
      return { atk, hp };
    };
    const maybeSummon = () => {
      if (!c.summon || gold < 100) return;
      gold -= 100;
      summonExp++;
      const expNeeded = 10 + summonLevel * 5;
      if (summonExp >= expNeeded) { summonExp -= expNeeded; summonLevel++; }
      const idx = rarityIndex();
      if (random() < 0.38) {
        const petIndex = Math.min(7, idx + (random() < 0.25 ? 1 : 0));
        const before = petTotals();
        petCounts[petIndex]++;
        if (c.autoDeployPet) activePet = petCounts.length - 1 - [...petCounts].reverse().findIndex(count => count > 0);
        const after = petTotals();
        atkBonus += after.atk - before.atk;
        hpBonus += after.hp - before.hp;
        petGrowth += after.atk + after.hp - before.atk - before.hp;
      } else {
        const slot = Math.floor(random() * 6), bonus = Math.round((idx + 1) * 2.5);
        const type = slot === 0 ? "atk" : slot === 5 ? "silver" : "hp";
        const key = `${slot}:${idx}`;
        const item = gearItems.get(key) || {
          ownedBonus: 0, equippedBonus: bonus, stars: 0, equipped: false,
        };
        const oldContribution = item.ownedBonus * item.stars + (item.equipped ? item.equippedBonus : 0);
        item.ownedBonus += bonus;
        item.stars = Math.min(4, item.stars + 1);
        gearItems.set(key, item);
        const contribution = item.ownedBonus * item.stars + (item.equipped ? item.equippedBonus : 0);
        const delta = contribution - oldContribution;
        if (type === "atk") atkBonus += delta;
        else if (type === "hp") { hpBonus += delta; gearHpBonus += delta; }
        else silverBonus += delta;
        gearGrowth += delta;
      }
      updateStats();
    };
    const tryBreakthrough = () => {
      while (true) {
        const progressionStep = realm >= 13 ? demigodAdvances : tier;
        const req = Math.floor(350 * Math.pow(3.5, realm) * Math.pow(2.25, progressionStep));
        const atPeak = realm < 13 && tier === 2;
        if (qi < req || (atPeak && zone <= realm + 1) || (realm >= 13 && demigodAdvances >= 1_000_000_000)) break;
        qi -= req;
        const at = time;
        if (realm >= 13) demigodAdvances++;
        else if (tier < 2) tier++;
        else { realm++; tier = 0; if (realm === 13) demigodAdvances = 0; }
        updateStats();
        const name = realm >= 13 ? `Demigod +${demigodAdvances}` : `Realm ${realm + 1} ${["Early", "Mid", "Peak"][tier]}`;
        (realmTimes[name] ||= []).push(at);
      }
    };

    updateStats();
    let enemyHp = spawn();
    tryBreakthrough();
    while (time < c.maxSeconds && clearedZone < c.targetZone) {
      const isBoss = stage === 50;
      const nextAttack = Math.max(0, attackInterval() - attackElapsed);
      const nextEnemyAttack = Math.max(0, enemyInterval() - enemyAttackElapsed);
      const dt = Math.min(nextAttack, nextEnemyAttack, nextHeal, isBoss ? bossRemaining : Infinity, isBoss ? bossCue : Infinity, c.maxSeconds - time);
      if (!(dt >= 0) || !Number.isFinite(dt)) break;
      time += dt; qi += qiPerSecond() * dt;
      attackElapsed += dt; enemyAttackElapsed += dt; nextHeal -= dt;
      if (isBoss) {
        bossRemaining -= dt; bossElapsed += dt; bossCue -= dt;
        if (bossRemaining <= 1e-8) {
          recordBoss(false); stage = 49; enemyHp = spawn(); attackElapsed = 0;
          continue;
        }
        if (bossCue <= 1e-8) bossCue = 3.2;
      }
      if (attackElapsed + 1e-8 >= attackInterval()) {
        attackElapsed = 0;
        const boss = stage === 50;
        const damage = atk * (0.65 + random() * 0.55) * (random() < critChance() ? critDamage() : 1);
        enemyHp -= damage;
        if (enemyHp <= 0) {
          enemies++;
          silver += Math.floor((18 + zone * 8 + stage * 3) * (1 + silverBonus / 100) * (1 + c.perkSilver * 0.05));
          hp = maxHp;
          if (boss) {
            recordBoss(true); clearedZone = zone; highestStage = 0; gold += Math.floor((100 + zone * 20) / 10);
            zoneTimes[zone] = time; zone++; stage = 1; enemyHp = spawn(); attackElapsed = 0;
            maybeSummon();
            if (clearedZone >= c.targetZone) { finished = true; break; }
          } else {
            highestStage = Math.max(highestStage, stage); stage++; enemyHp = spawn();
          }
        }
      }
      const incomingInterval = enemyInterval();
      if (enemyAttackElapsed + 1e-8 >= incomingInterval) {
        enemyAttackElapsed -= incomingInterval;
        const boss = stage === 50;
        const base = 19 * (1 + 0.005 * stage) * Math.pow(1.26, zone) * Math.pow(2, Math.floor((zone - 1) / 10)) * (boss ? 1.85 : 1) * (1 + c.cycle);
        const heavy = boss && bossCue < 0.35;
        const dr = Math.min(0.55, c.reduction + c.perkHp * 0.05 + (gearHpBonus / 100) * 0.25);
        const damage = Math.max(1, base * (0.85 + random() * 0.35) * (heavy ? 1.8 : 1) * (1 - dr) * (c.meridianGovernor ? 1.1 : 1));
        hp -= damage;
        if (hp <= 0) {
          deaths++; hp = maxHp; stage = 1;
          if (boss) recordBoss(false);
          enemyHp = spawn(); attackElapsed = 0;
        }
      }
      if (nextHeal <= 1e-8) { if (random() < 0.024) hp = Math.min(maxHp, hp + 8); nextHeal = 0.1; }
      if (stage === 50 && bossCue <= 1e-8) bossCue = 3.2;
      tryBreakthrough();
    }
    const karma = clearedZone * 100 + highestStage;
    return { time, clearedZone, realm, tier, silver, gold, deaths, enemies, bossAttempts, bossWins,
      bossTimeTotal, avgBoss: bossAttempts ? bossTimeTotal / bossAttempts : 0, karma, resonance: clearedZone * 10,
      gearGrowth, petGrowth, zoneTimes, realmTimes, reached: clearedZone >= c.targetZone, finished };
  }

  function median(values) {
    if (!values.length) return null;
    const a = [...values].sort((x, y) => x - y), m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
  }
  function renderSummary(c, runs) {
    const complete = runs.filter(r => r.reached).length;
    const avg = key => runs.reduce((s, r) => s + r[key], 0) / runs.length;
    const zoneIds = [...new Set(runs.flatMap(r => Object.keys(r.zoneTimes).map(Number)))].sort((a, b) => a - b);
    const realmNames = [...new Set(runs.flatMap(r => Object.keys(r.realmTimes)))];
    const zoneRows = zoneIds.map(zone => {
      const vals = runs.map(r => r.zoneTimes[zone]).filter(Number.isFinite);
      return `<tr><td>Zone ${zone} cleared</td><td>${vals.length}/${runs.length}</td><td>${vals.length ? duration(median(vals)) : "—"}</td><td>${vals.length ? duration(Math.min(...vals)) : "—"}</td></tr>`;
    }).join("");
    const realmRows = realmNames.map(name => {
      const vals = runs.map(r => r.realmTimes[name]).filter(Boolean).map(a => a[0]);
      return `<tr><td>${name}</td><td>${vals.length}/${runs.length}</td><td>${vals.length ? duration(median(vals)) : "—"}</td><td>—</td></tr>`;
    }).join("");
    const totalEnemy = runs.reduce((s, r) => s + r.enemies, 0), totalBoss = runs.reduce((s, r) => s + r.bossAttempts, 0);
    results.innerHTML = `<div class="summary">
      <div class="metric"><b>${complete}/${runs.length} (${fmt(complete / runs.length * 100, 1)}%)</b><span>Runs reaching target zone ${c.targetZone}</span></div>
      <div class="metric"><b>${duration(median(runs.map(r => r.time)))}</b><span>Median elapsed time (capped runs included)</span></div>
      <div class="metric"><b>${fmt(avg("deaths"), 2)}</b><span>Average defeats per run · ${fmt(totalEnemy ? (1 - runs.reduce((s,r)=>s+r.deaths,0)/totalEnemy)*100 : 100, 1)}% between-defeat survival</span></div>
      <div class="metric"><b>${totalBoss ? duration(runs.reduce((s,r)=>s+r.bossTimeTotal,0) / totalBoss) : "—"}</b><span>Average boss attempt duration</span></div>
      <div class="metric"><b>${fmt(avg("silver"), 0)}</b><span>Average Silver earned</span></div>
      <div class="metric"><b>${fmt(avg("gold"), 0)}</b><span>Average Gold balance at finish</span></div>
      <div class="metric"><b>+${fmt(avg("gearGrowth"), 1)}% / +${fmt(avg("petGrowth"), 1)}%</b><span>Estimated gear / pet bonus added</span></div>
      <div class="metric"><b>${fmt(avg("karma"), 0)} ✦ / +${fmt(avg("resonance"), 0)}%</b><span>Estimated reincarnation Karma / Qi resonance</span></div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Milestone</th><th>Reached</th><th>Median elapsed</th><th>Fastest</th></tr></thead><tbody>${zoneRows}${realmRows}</tbody></table></div>
      <p class="notes">Boss win rate: ${totalBoss ? fmt(runs.reduce((s,r)=>s+r.bossWins,0) / totalBoss * 100, 1) : "—"}%. ${c.summon ? "Optional Gold summons were purchased at each boss clear where affordable." : "Gold was accumulated but not spent; enable Gold summons to model gear/pet growth."} ${c.autoDeployPet ? "Newly acquired pets follow the game's highest-index auto-equip priority; existing starting pet bonuses are treated as already included in the inputs." : "Summoned pets contribute owned bonuses only; starting pet inputs are treated as already-combined effective bonuses."} The combat process is stochastic and breakthrough timing is automatic in this estimate.</p>`;
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();
    const c = readConfig();
    const submit = form.querySelector("button[type=submit]");
    submit.disabled = true; results.innerHTML = ""; status.textContent = "Simulating…";
    await new Promise(resolve => requestAnimationFrame(resolve));
    try {
      const runs = [];
      for (let i = 0; i < c.runs; i++) {
        runs.push(runJourney(c, (c.seed + Math.imul(i, 0x9E3779B9)) >>> 0));
        if (i % 5 === 4) { status.textContent = `Simulating ${i + 1}/${c.runs}…`; await new Promise(resolve => setTimeout(resolve, 0)); }
      }
      renderSummary(c, runs); status.textContent = `Complete · seed ${c.seed}`;
    } catch (error) { console.error(error); status.textContent = "Simulation failed; check the inputs and browser console."; }
    finally { submit.disabled = false; }
  });
})();
