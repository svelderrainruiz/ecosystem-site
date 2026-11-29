This branch exists only as a stable anchor for the ALW judge heartbeat check run (REQ: alw-judge contract, 'alert_repo').
It is created once and never moves. judge_heartbeat posts a check run on this branch's head commit every minute;
judge-down.yml (added once the first heartbeat check run exists) alerts if that check run goes missing or stale.
