sig Addr {}
sig Data {}

sig Memory {
	addrs: set Addr,
	map: addrs -> one Data
}

sig MainMemory extends Memory { }

sig Cache extends Memory {
	dirty: set addrs
}

sig System {
	cache: Cache,
	main: MainMemory
}

fact {
	all s:System | s.cache.addrs in s.main.addrs
}

pred write [s_i, s_o: System, d: Data, a: Addr] {
	s_o.cache.map = s_i.cache.map ++ (a -> d)
	s_o.cache.dirty = s_i.cache.dirty + a
	s_o.main = s_i.main
}

pred read [s_i, s_o: System, a: Addr, d_o: Data] {
	some (s_i.cache.map[a]) 
		implies s_i.cache.map[a] = d_o and s_i = s_o
		else 	
			s_i.main.map[a]  = d_o and 
			load[s_i, s_o, a]
}

pred load [s_i, s_o: System, a: Addr] {
	s_o.cache.map = s_i.cache.map ++ (a -> s_i.main.map[a])
	s_i.cache.dirty = s_o.cache.dirty
	s_i.main = s_o.main
}

pred flush [s_i, s_o: System, a: Addr] {
	s_o.cache.dirty = s_i.cache.dirty - a
	s_i.cache.map = s_o.cache.map
	s_o.main.map = s_i.main.map ++ (a -> s_i.cache.map[a])
}

pred consistent [s:System] {
	s.cache.map - (s.cache.dirty -> Data) in s.main.map
}

assert writeConsistent {
	all s1, s2: System, a: Addr, d: Data |
		consistent[s1] and write[s1, s2, d, a] implies
			consistent[s2]
}

assert readConsistent {
	all s1, s2: System, a: Addr, d: Data |
		consistent[s1] and read[s1, s2, a, d] implies
			consistent[s2]
}

assert loadConsistent {
	all s1, s2: System, a: Addr |
		consistent[s1] and load[s1, s2, a] implies
			consistent[s2]
}

assert flushConsistent {
	all s1, s2: System, a: Addr |
		consistent[s1] and load[s1, s2, a] implies
			consistent[s2]
}


check writeConsistent for 10
check readConsistent for 10
check loadConsistent for 10
check flushConsistent for 10
