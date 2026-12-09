/// <reference types="node" />
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  cleanReferralInput,
  codeFromInstallReferrer,
  codeFromInviteUrl,
  inviteLink,
  inviteMessage,
  normalizeReferralCode,
  playStoreUrl,
} from './referral-code';

test('normalizes codes', () => {
  assert.equal(normalizeReferralCode('ptr829'), 'PTR829');
  assert.equal(normalizeReferralCode(' PTR-829 '), 'PTR829');
  assert.equal(normalizeReferralCode('PTR82'), null);
  assert.equal(normalizeReferralCode('829PTR'), null);
  assert.equal(normalizeReferralCode(''), null);
  assert.equal(normalizeReferralCode(undefined), null);
  assert.equal(cleanReferralInput('ptr 8299'), 'PTR829');
});

test('reads codes from invite links', () => {
  assert.equal(codeFromInviteUrl('https://www.ondemanders.com/invite/PTR829'), 'PTR829');
  assert.equal(codeFromInviteUrl('https://ondemanders.com/invite/ptr829/'), 'PTR829');
  assert.equal(codeFromInviteUrl('https://www.ondemanders.com/invite/PTR829?utm_source=x#top'), 'PTR829');
  assert.equal(codeFromInviteUrl('ondemanders://invite/PTR829'), 'PTR829');
  assert.equal(codeFromInviteUrl('ondemanders:///invite/PTR829'), 'PTR829');
  assert.equal(codeFromInviteUrl('https://evil.example/invite/PTR829'), null);
  assert.equal(codeFromInviteUrl('https://www.ondemanders.com/privacy'), null);
  assert.equal(codeFromInviteUrl('https://www.ondemanders.com/invite/PTR829/extra'), null);
  assert.equal(codeFromInviteUrl('ondemanders://auth/callback?code=abc'), null);
  assert.equal(codeFromInviteUrl('https://www.ondemanders.com/invite/not-a-code'), null);
  assert.equal(codeFromInviteUrl(null), null);
});

test('reads codes from the Play install referrer', () => {
  assert.equal(codeFromInstallReferrer('referral_code=PTR829'), 'PTR829');
  assert.equal(codeFromInstallReferrer('utm_source=invite&referral_code=ptr829'), 'PTR829');
  assert.equal(codeFromInstallReferrer('referral_code%3DPTR829'), 'PTR829');
  assert.equal(codeFromInstallReferrer('referral_code%253DPTR829'), 'PTR829');
  assert.equal(codeFromInstallReferrer('utm_source=google-play&utm_medium=organic'), null);
  assert.equal(codeFromInstallReferrer('referral_code=%'), null);
  assert.equal(codeFromInstallReferrer(''), null);
});

test('builds links that round-trip', () => {
  assert.equal(inviteLink('PTR829'), 'https://www.ondemanders.com/invite/PTR829');
  assert.equal(codeFromInviteUrl(inviteLink('PTR829')), 'PTR829');
  const store = playStoreUrl('PTR829');
  assert.equal(
    store,
    'https://play.google.com/store/apps/details?id=com.ondemanders.app&referrer=referral_code%3DPTR829',
  );
  assert.equal(codeFromInstallReferrer(new URL(store).searchParams.get('referrer')), 'PTR829');
  assert.ok(inviteMessage('PTR829').endsWith('\n\nSign up here: https://www.ondemanders.com/invite/PTR829'));
});
