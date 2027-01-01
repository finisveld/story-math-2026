# Four-point geometry component

Public standalone JavaScript module for an interactive plane geometry exhibit. Use browser ES modules and no dependencies. No dynamic code evaluation or network operations.

The bottom vertices A=(0,0) and B=(1,0) stay fixed. Top vertices D=(x,y) and C=(x+1,y) move together as a rigid pair. Order the returned points A,B,C,D. Start at (x,y)=(0,1). A useful other layout is (1/2,sqrt(3)/2). Picking either upper vertex should work without jumping. Positive y points up. Normalize the offset to [-0.75,0.75] times [0.55,1.35]. Support both slants.

Expose unit.mjs with layout(x,y) returning {points:[{x,y},...],edges:[[i,j],...]}, project(width,height,padding) returning {toScreen(point),toWorld(point)}, drag(origin,start,current,projection,radiusPx) returning {x,y}, sample(t) returning {x,y}. Use CSS pixels. No hidden mutable globals. sample is a reversible deterministic animation track through the square, a brief visibly imperfect trial, then the right slant. No animation timer in this module.

The consumer draws lines only for true unit lengths, allowing roundoff at 1e-9. Snapping is separate from counting. Show exactly four, then five edges at the endpoints. Respect a user's actual release position outside the snap radius. Screen fitting should include all allowable points, retain equal axis scales and not crop when tall or wide. Invalid numbers must not silently produce NaN coordinates.

Ship node:test tests as unit.test.mjs adjacent to the module. Document the observable behavior of dragging, sampling, and error handling.
