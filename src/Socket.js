// No socket server on the new backend yet (phase 2).
// Stub with the same interface the app uses; presence stays empty.
const socket = {
    auth: {},
    connected: false,
    on: () => {},
    off: () => {},
    emit: () => {},
    connect: () => {},
    disconnect: () => {},
};

export default socket;