-- KEYS[1]: IP address key (e.g., "rate_limit:192.168.1.1")
-- ARGV[1]: Window size in seconds (e.g., 60)
-- ARGV[2]: Max requests allowed (e.g., 10)
-- ARGV[3]: Current request timestamp (microseconds for uniqueness)

local key = KEYS[1]
local window = tonumber(ARGV[1])
local limit = tonumber(ARGV[2])
local now = tonumber(ARGV[3])

-- Remove entries outside the window
redis.call('ZREMRANGEBYSCORE', key, 0, now - (window * 1000))

-- Count current requests
local count = redis.call('ZCARD', key)

if count < limit then
    -- Add current request with unique member (timestamp + random)
    redis.call('ZADD', key, now, now .. ":" .. math.random(1000))
    -- Set expiry to clean up old keys
    redis.call('EXPIRE', key, window)
    return 1  -- ALLOWED
else
    redis.PUBLISH("block-events", "MEssage blocked")
    return 0  -- BLOCKED
end