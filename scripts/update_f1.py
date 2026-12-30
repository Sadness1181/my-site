#!/usr/bin/env python3
"""Refresh the 2027 season snapshot; on failure leave the last valid data intact."""
import argparse, datetime as dt, json, os, pathlib, sys, time, urllib.error, urllib.request
YEAR=2027
BASE="https://api.jolpi.ca/ergast/f1"
LIMIT=100
ROOT=pathlib.Path(__file__).resolve().parents[1]
OUT=ROOT/"data/f1-2027.json"
KEYS=("schedule","drivers","teams","races","sprints")
def now_utc(): return dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds").replace("+00:00","Z")
def blank(): return {"schema":1,"season":YEAR,"source":"https://github.com/jolpica/jolpica-f1","license":"CC BY-NC-SA 4.0","license_url":"https://creativecommons.org/licenses/by-nc-sa/4.0/","adaptation":"Normalized race and standings data","updated_at":None,"checked_at":None,**{k:[] for k in KEYS}}
def request(endpoint, offset):
    url=f"{BASE}/{YEAR}/{endpoint}.json?limit={LIMIT}&offset={offset}"
    for attempt in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Personal-F1-Fan-Dashboard/1.0","Accept":"application/json"}),timeout=30) as resp:
                m=json.load(resp)["MRData"]
            if int(m["offset"])!=offset or int(m["total"])<0: raise ValueError("Invalid pagination")
            time.sleep(.65)
            return m
        except (OSError,ValueError,KeyError) as exc:
            if attempt==2: raise
            delay=5*(attempt+1)
            if isinstance(exc,urllib.error.HTTPError) and exc.code==429:
                try: delay=max(delay,min(120,int(exc.headers.get("Retry-After","30"))))
                except ValueError: delay=30
            time.sleep(delay)
def page_rows(endpoint, table, child=None):
    rows=[]; offset=0; total=None
    for _ in range(100):
        m=request(endpoint,offset)
        actual=int(m["total"])
        if total is None: total=actual
        if actual!=total: raise ValueError("Source changed during pagination; retry next run")
        if table=="StandingsTable":
            t=m[table]; raw=t["StandingsLists"]
            batch=[r for s in raw for r in s[child]]
            if any(str(s.get("season"))!=str(YEAR) for s in raw): raise ValueError("Wrong season")
        else:
            t=m[table];raw=t["Races"]
            if any(str(s.get("season"))!=str(YEAR) for s in raw): raise ValueError("Wrong season")
            if child:
                batch=[(r,x) for r in raw for x in r[child]]
            else: batch=raw
        if str(t.get("season"))!=str(YEAR): raise ValueError("Wrong season table")
        rows.extend(batch)
        if len(rows)==total: return rows
        if not batch or len(rows)>total: raise ValueError("Incomplete pagination")
        offset+=len(batch)
    raise ValueError("Too many pages")
def text(v): return str(v or "")
def number(v): return float(v)
def driver(d): return {"id":d["driverId"],"name":f'{d["givenName"]} {d["familyName"]}',"family":d["familyName"],"country":d.get("nationality","")}
def team(c): return {"id":c["constructorId"],"name":c["name"],"country":c.get("nationality","")}
def date_stamp(obj):
    if not obj or not obj.get("date"): return None
    date=obj["date"];dt.date.fromisoformat(date)
    if not obj.get("time"): return date
    stamp=date+"T"+obj["time"]
    parsed=dt.datetime.fromisoformat(stamp.replace("Z","+00:00"))
    if parsed.tzinfo is None: parsed=parsed.replace(tzinfo=dt.timezone.utc)
    return parsed.astimezone(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
def normalize_schedule(rows):
    out=[]
    for r in rows:
        circuit=r["Circuit"]
        sessions={k:date_stamp(v) for k,v in [("race",r),("qualifying",r.get("Qualifying")),("sprint",r.get("Sprint")),("sprintQualifying",r.get("SprintQualifying") or r.get("SprintShootout"))] if v and v.get("date")}
        if not sessions.get("race"): raise ValueError("Missing race date")
        out.append({"round":int(r["round"]),"circuit":circuit["circuitId"],"name":r["raceName"],"country":circuit["Location"]["country"],"sessions":sessions})
    return sorted(out,key=lambda r:r["round"])
def normalize_drivers(rows):
    out=[]
    for r in rows:
        out.append({**driver(r["Driver"]),"teams":[team(c) for c in r["Constructors"]],"position":text(r["positionText"] if r.get("positionText") and not str(r["positionText"]).isdigit() else r["position"]),"rank":int(r["position"]),"points":number(r["points"]),"wins":int(r["wins"])})
    return sorted(out,key=lambda r:r["rank"])
def normalize_teams(rows):
    return sorted([{**team(r["Constructor"]),"position":text(r["position"]),"rank":int(r["position"]),"points":number(r["points"]),"wins":int(r["wins"])} for r in rows],key=lambda r:r["rank"])
def normalize_results(rows):
    rounds={}
    for parent,r in rows:
        n=int(parent["round"]);group=rounds.setdefault(n,{"round":n,"circuit":parent["Circuit"]["circuitId"],"name":parent["raceName"],"results":[]})
        group["results"].append({"driver":driver(r["Driver"]),"team":team(r["Constructor"]),"position":text(r.get("positionText") or r["position"]),"rank":int(r["position"]),"points":number(r["points"]),"laps":int(r["laps"]),"status":r.get("status",""),"time":r.get("Time",{}).get("time","")})
    for r in rounds.values():
        r["results"].sort(key=lambda x:x["rank"])
        if len({x["driver"]["id"] for x in r["results"]})!=len(r["results"]): raise ValueError("Duplicate drivers")
    return [rounds[k] for k in sorted(rounds)]
def refresh(previous):
    funcs={"schedule":lambda:normalize_schedule(page_rows("races","RaceTable")), "drivers":lambda:normalize_drivers(page_rows("driverstandings","StandingsTable","DriverStandings")), "teams":lambda:normalize_teams(page_rows("constructorstandings","StandingsTable","ConstructorStandings")), "races":lambda:normalize_results(page_rows("results","RaceTable","Results")), "sprints":lambda:normalize_results(page_rows("sprint","RaceTable","SprintResults"))}
    current={**blank(),**previous}; stamp=now_utc();ok=0;errors=[]
    for key,fn in funcs.items():
        try:
            rows=fn()
            if key=="schedule" and rows:
                if len({r["round"] for r in rows})!=len(rows) or len({r["circuit"] for r in rows})!=len(rows): raise ValueError("Duplicate schedule entries")
                # A partially populated API schedule must never erase the official 24-round baseline.
                if len(rows)<24: raise ValueError("Schedule incomplete; retaining baseline")
            if previous[key] and not rows: raise ValueError("Unexpected empty data; preserving last good snapshot")
            if key in ("races","sprints") and len(rows)<len(previous[key]): raise ValueError("Missing previously published rounds")
            if key in ("races","sprints"):
                old={r["round"]:r for r in previous[key]}
                if any(len(r["results"])<len(old.get(r["round"],{}).get("results",[])) for r in rows): raise ValueError("Missing previously published results")
            if key in ("drivers","teams") and previous[key] and len(rows)<len(previous[key]): raise ValueError("Incomplete standings")
            current[key]=rows;ok+=1
            print(f"{key}: {len(rows)}",flush=True)
        except Exception as e:
            errors.append(key)
            print(f"WARNING {key}: {e}",file=sys.stderr,flush=True)
    if not ok: raise RuntimeError("All source requests failed; leaving snapshot untouched")
    changed=any(current[k]!=previous[k] for k in KEYS)
    if changed: current["updated_at"]=stamp
    # Refresh a heartbeat at most weekly even if no racing data changed (e.g. off season).
    checked=previous.get("checked_at")
    if changed or not checked or dt.datetime.fromisoformat(stamp.replace("Z","+00:00"))-dt.datetime.fromisoformat(checked.replace("Z","+00:00"))>=dt.timedelta(days=7):
        current["checked_at"]=stamp
    return current, errors
def main():
    parser=argparse.ArgumentParser();parser.add_argument("--out",type=pathlib.Path,default=OUT);args=parser.parse_args()
    previous=json.loads(args.out.read_text()) if args.out.exists() else blank()
    if previous.get("schema")!=1 or previous.get("season")!=YEAR or any(not isinstance(previous.get(k),list) for k in KEYS): raise ValueError("Unexpected snapshot format")
    current,errors=refresh(previous)
    if current!=previous or not args.out.exists():
        args.out.parent.mkdir(parents=True,exist_ok=True)
        tmp=args.out.with_suffix(".tmp"); tmp.write_text(json.dumps(current,ensure_ascii=False,separators=(",",":"),allow_nan=False)+"\n",encoding="utf-8");os.replace(tmp,args.out)
    if errors: print("Preserved last successful data for: "+", ".join(errors),file=sys.stderr)
if __name__=="__main__": main()
