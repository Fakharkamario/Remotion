import sys,json,os; from lpx import *
U=json.load(open("plan.json"))["unique"]; j,n=int(sys.argv[1]),int(sys.argv[2])
for i in range(j,len(U),n): frame(**U[i]).save(f"poses/{i}.png")
