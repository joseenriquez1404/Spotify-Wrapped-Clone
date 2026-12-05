# Backend is stateless: the frontend holds the Access Token

The Node backend kept the Listener's tokens in global variables, so it could only serve one Listener and lost them on restart. The new backend stores nothing: after login it hands the Access Token to the frontend (in the URL fragment, not the query string, so it stays out of server logs) and the frontend sends it back as `Authorization: Bearer` on every request. This lets many Listeners use one deployment, at the cost of the frontend being responsible for storing the token.
