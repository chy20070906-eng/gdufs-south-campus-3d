"""Crucial difference from the interior stairs: these flights go straight.

The crest of the blue stair, main gallery and open piers are visible in
the official video. The numbers below are access studies, not a survey.
Each frame uses t increasing southeast parallel to edge 9, x towards the lake.
"""
from math import dist


def gallery_plan(a,b,frame,at,unit):
    length=dist(a,b)
    axis=unit([v-u for v,u in zip(b,a)])
    root=frame(a,axis,0,length)
    p=lambda s,d:at(root,d,s)
    # Meet the two projecting blocks in architecture.lab_front.
    start=round(length*.5394,6)
    end=round(length*.644,6)
    rear,front=2.25,4.50
    # A shallow middle landing is included in the longer ground flight.
    def flight(key,label,s,t,d,width,low,high,rest=0):
        o=frame(p(s,d),axis,width,t-s)
        o.update(key=key,name=label,straight=True,run=o["depth"],steps=24,rest=rest,
                 low=low,high=high)
        return o
    stairs=[
        flight("labLake","湖岸",124.33,133.33,8.0,2.20,1,2,1.44),
        flight("labWest","外廊西",125.49,133.33,3.375,2.25,2,5),
        flight("labEast","外廊东",136.05,143.89,3.375,2.25,2,5),
    ]
    # This shared upper aperture lies between a teaching room and an
    # internal stair. Swing-free passage to the ground uses the lake stair.
    gate=dict(edge=9,center=p(139.536,0),width=3.468,at=139.536)
    posts=[p(s,5.29) for s in (126.08,129.43,132.37,137.02,141.59)]
    storeys=[]
    for n in range(2,6):
        # Plates are flat walking regions, excluding the sloped flights.
        spans=[[start,end,0,rear],[start,125.49,rear,front],
               [133.33,136.05,rear,front],[143.89,end,rear,front]]
        # Gaps onto the stairs are only open at their reachable ends.
        rails=[[start,0,start,front],[end,0,end,front]]
        for flight_ in stairs[1:]:
            s=125.49 if flight_["key"]=="labWest" else 136.05
            t=s+flight_["run"]
            if n==2:
                rails.append([t,rear,t,front])
            if n==5:
                rails.append([s,rear,s,front])
        if n==2:
            # The southern orange wing has a blue fascia with a balcony
            # wrapping its base. Avoid placing the player inside the window wall.
            spans+=[[104.91,start,4.945,6.84],[start,136.05,front,6.84],
                    [133.33,136.05,6.84,9.10]]
            rails+=[[143.89,front,end,front],
                    [104.91,4.945,104.91,6.84],
                    [104.91,6.84,133.33,6.84],
                    [136.05,front,136.05,9.10],
                    [133.33,9.10,136.05,9.10]]
        else:
            rails+=[[start,front,125.49,front],[133.33,front,136.05,front],
                    [143.89,front,end,front]]
        solid=[[p(s,d),p(t,h)] for s,d,t,h in rails]
        if n==2:
            solid.extend([[p(104.91,4.78),p(start,4.78)],[p(start,4.49),p(start,4.96)]])
        # A few centimetres of overlap at a joint eliminate a floating-point
        # crack between adjacent polygons. The rail segments define the limits.
        decks=[[p(s-.03,d-.03),p(t+.03,d-.03),p(t+.03,h+.03),p(s-.03,h+.03)]
               for s,t,d,h in spans]
        storeys.append(dict(n=n,panels=spans,rails=rails,barriers=solid,decks=decks))
    return dict(frame=root,towers=posts,gate=gate,stairs=stairs,floors=storeys,
                placeholder="校方图片可见临湖外梯、圆柱与蓝色平台。梯段尺寸、平台边界、进楼开口及通行楼层均为占位。")
