import { useState, useEffect } from 'react';
import { openDB, IDBPDatabase } from 'idb';
import { DB_NAME, DB_VERSION, OBJECT_STORES } from '../constants';

export const useIndexedDB = () => {
    const [db, setDb] = useState<IDBPDatabase | null>(null);
    const [dbInitialized, setDbInitialized] = useState(false);

    useEffect(() => {
        const initDB = async () => {
            try {
                const database = await openDB(DB_NAME, DB_VERSION, {
                    upgrade(db, oldVersion) {
                        // Handle removal of 'styles' store from v1
                        if (oldVersion < 2 && db.objectStoreNames.contains('styles')) {
                            db.deleteObjectStore('styles');
                        }

                        for (const storeName of OBJECT_STORES) {
                            if (!db.objectStoreNames.contains(storeName)) {
                                db.createObjectStore(storeName, { keyPath: 'id' });
                            }
                        }
                    },
                });
                setDb(database);
                setDbInitialized(true);
            } catch (error) {
                console.error("Failed to initialize database:", error);
            }
        };

        initDB();
    }, []);

    return { db, dbInitialized };
};
