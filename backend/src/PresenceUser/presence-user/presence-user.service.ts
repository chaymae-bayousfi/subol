import { Injectable } from '@nestjs/common';

@Injectable()
export class PresenceUserService {
    private readonly connectedUsers = new Map<string, Set<string>>

    addSocket(userId:string,socketId:string):boolean
    {
        let sockets = this.connectedUsers.get(userId)
        const wasOffline = !sockets || sockets.size === 0
        if(!sockets)
        {
            sockets = new Set<string>()
            this.connectedUsers.set(userId,sockets)
        }

        sockets.add(socketId)
        return wasOffline
    }

    removeSocket(userId:string , socketId:string):boolean
    {
        const sockets = this.connectedUsers.get(userId);

        if (!sockets)
            return false;

        sockets.delete(socketId);

        if (sockets.size === 0) {
            this.connectedUsers.delete(userId);
            return true;
        }

        return false;
    }

    isOnline(userId:string):boolean
    {
        return this.connectedUsers.has(userId)
    }
}


