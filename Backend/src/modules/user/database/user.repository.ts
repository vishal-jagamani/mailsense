import { User, UserInput } from './user.model.js';

export class UserRepository {
    public static async updateUser(auth0UserId: string, user: UserInput) {
        const response = await User.findOneAndUpdate({ auth0UserId }, user, { new: true });
        return response;
    }

    public static async deleteUser(auth0UserId: string): Promise<number> {
        const result = await User.deleteOne({ auth0UserId });
        return result.deletedCount ?? 0;
    }
}
