import numpy as np
def leak(out,x,y):  # the first frame of the roll: daylight got in at the edge while the film was loaded
    k=np.exp(-np.maximum(x-.035-.03*np.sin(y*3.1+.6)-.012*np.sin(y*9.),0)*17)[...,None]
    return 1-(1-out)*np.exp(-k*np.array([3.2,1.05,.16]))
L={'s09':dict(ev=-.55,wb=(.96,1,1.07)),
's04':dict(ev=-.32,sat=1.1,wb=(.95,1,1.12)),
's02':dict(ev=-.85,sat=1.05,wb=(1.02,1,.97)),
's10':dict(ev=-.5,sat=1.08,wb=(1.0,1,1.0)),
's05':dict(ev=-.45),
's07':dict(ev=-.25,sat=1.05,wb=(.97,1,1.05)),
's06':dict(ev=-.35),
's11':dict(ev=-.8,sat=1.0),
's08':dict(ev=-.95,sat=.98,wb=(1.03,1.0,.86)),
's12':dict(ev=-1.15,sat=1.0,wb=(.98,1.03,.95)),
's01':dict(ev=-.05,sat=1.05,burn=leak),
's03':dict(ev=-.85,sat=1.02)}
