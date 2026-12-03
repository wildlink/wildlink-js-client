/* eslint-disable @typescript-eslint/no-empty-function */
/* global describe it */
import 'mocha';
import expect from 'expect';

import { WildlinkClient, ActiveDomain, VERSION } from '../src';
import { version } from '../package.json';

const SECRET = 'SECRET';
const DEVICE_ID = 0;
const DEVICE_TOKEN = 'DEVICE_TOKEN';
const DEVICE_KEY = 'DEVICE_KEY';
const DEVICE = {
  DeviceID: DEVICE_ID,
  DeviceToken: DEVICE_TOKEN,
  DeviceKey: DEVICE_KEY,
};

describe('WildlinkClient', (): void => {
  describe('VERSION', (): void => {
    it('should match the version in the package.json', () => {
      expect(VERSION).toEqual(version);
    });
  });
  describe('constructor', (): void => {
    it('should throw if no secret', (): void => {
      try {
        new WildlinkClient('', 1);
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
        expect(error.status).toBe(undefined);
      }
    });
    it('should throw if no application ID', (): void => {
      try {
        new WildlinkClient(SECRET, 0);
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
        expect(error.status).toBe(undefined);
      }
    });
  });
  describe('init()', (): void => {
    let client: WildlinkClient;
    it('should reject if ran twice', async (): Promise<void> => {
      try {
        client = new WildlinkClient(SECRET, 1);
        await client.init(DEVICE);
        await client.init();
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
      }
    });
    it('should be defined', (): void => {
      expect(client.getDeviceToken).toBeInstanceOf(Function);
    });
  });
  describe('getDevice()', (): void => {
    it('should throw if client is not initialized yet', (): void => {
      const uninitializedClient = new WildlinkClient(SECRET, 1);
      try {
        uninitializedClient.getDevice();
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(error.body).toBe('WildlinkClient has not been initialized yet');
        expect(error.status).toBe(undefined);
      }
    });
    it('should throw if init() failed to create a device', async (): Promise<
      void
    > => {
      const failedClient = new WildlinkClient(SECRET, 1, {
        api: 'http://127.0.0.1:1',
      });
      try {
        await failedClient.init();
      } catch (error) {
        // device creation is expected to fail against an unreachable API
      }
      try {
        failedClient.getDevice();
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(error.body).toBe('WildlinkClient has not been initialized yet');
      }
    });
    it('should return the device once initialized', async (): Promise<void> => {
      const initializedClient = new WildlinkClient(SECRET, 1);
      await initializedClient.init(DEVICE);
      expect(initializedClient.getDevice()).toEqual(DEVICE);
    });
  });
  const WLClient = new WildlinkClient(SECRET, 1);
  describe('getDeviceToken()', (): void => {
    it('should be defined', (): void => {
      expect(WLClient.getDeviceToken).toBeInstanceOf(Function);
    });
  });
  describe('getDeviceKey()', (): void => {
    it('should be defined', (): void => {
      expect(WLClient.getDeviceKey).toBeInstanceOf(Function);
    });
  });
  describe('getDeviceId()', (): void => {
    it('should be defined', (): void => {
      expect(WLClient.getDeviceId).toBeInstanceOf(Function);
    });
  });
  describe('getDomains()', (): void => {
    it('should be defined', (): void => {
      expect(WLClient.getDomains).toBeInstanceOf(Function);
    });
  });
  describe('generateVanity()', (): void => {
    const activeDomain: ActiveDomain = {
      ID: 123,
      Domain: 'test.com',
      Merchant: {
        ID: 321,
        Name: 'Test',
        MaxRate: null,
      },
    };
    it('should be defined', (): void => {
      expect(WLClient.generateVanity).toBeInstanceOf(Function);
    });
    it('should reject since client is not initialized yet', async (): Promise<
      void
    > => {
      try {
        await WLClient.generateVanity('', activeDomain);
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
        expect(error.status).toBe(undefined);
      }
    });
    it('should reject since no URL provided', async (): Promise<void> => {
      try {
        WLClient.init(DEVICE);
        await WLClient.generateVanity('', activeDomain);
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
        expect(error.status).toBe(undefined);
      }
    });
    it('should reject since url does not contain ConceptDomain.Value', async (): Promise<
      void
    > => {
      try {
        await WLClient.generateVanity('http://google.com', activeDomain);
        expect((): void => {}).toBeCalledTimes(0);
      } catch (error) {
        expect(error.result).toBeFalsy();
        expect(typeof error.body).toBe('string');
        expect(error.status).toBe(undefined);
      }
    });
  });
});
