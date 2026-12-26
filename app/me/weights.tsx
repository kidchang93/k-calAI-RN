import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { ChunkyButton } from '@/components/chunky-button';
import { DetailHeader } from '@/components/detail-header';
import { ErrorBanner } from '@/components/error-banner';
import { LoadingState } from '@/components/loading-state';
import { Screen } from '@/components/screen';
import { DISPLAY_FONT } from '@/constants/typography';
import { confirmDialog } from '@/services/dialog';
import { formatMeasuredAt } from '@/services/format';
import {
  createWeight,
  deleteWeight,
  getWeights,
  updateWeight,
  WeightLog,
} from '@/services/health-api';

// 최근 기록만 보여준다. 그래프는 케어 탭에 있다 — 이 화면의 범위가 아니다.
const RECENT_LIMIT = 30;

export default function WeightsScreen() {
  // 최근 측정이 앞에 온다. 화면에는 RECENT_LIMIT 개만 그리지만, 마지막 줄의 '직전 대비'를 셀 수
  // 있도록 전부 들고 있는다.
  const [weights, setWeights] = useState<WeightLog[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [weightText, setWeightText] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editText, setEditText] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadWeights = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const result = await getWeights();

      // 서버 정렬을 신뢰하지 않는다 — 최근 측정이 위로 오게 정렬한다.
      const sorted = [...result].sort((a, b) => b.measured_at.localeCompare(a.measured_at));

      setWeights(sorted);
      // 비어 있을 때만 가장 최근 값으로 채운다 — ± 로 조금씩 맞추면 된다. 입력 중인 값은 덮지 않는다.
      setWeightText((current) =>
        current === '' && sorted.length > 0 ? String(sorted[0].weight_kg) : current,
      );
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadWeights();
  }, [loadWeights]);

  const weight = Number(weightText);
  const isValid = isValidWeight(weight);
  // Number('') 는 0 이라 빈칸에서 ± 를 누르면 0.1 이 된다 — 빈칸·숫자 아님에서는 막는다.
  const canStep = weightText.trim() !== '' && Number.isFinite(weight);

  // 0.1kg 씩. 10배 정수로 더해 0.30000000000000004 같은 부동소수 꼬리를 남기지 않는다.
  const step = (tenths: number) => {
    setWeightText(((Math.round(weight * 10) + tenths) / 10).toFixed(1));
  };

  const save = async () => {
    setIsSaving(true);
    setErrorMessage(null);

    try {
      await createWeight({ weight_kg: weight });
      setWeightText('');
      await loadWeights();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const saveEdit = async (id: number) => {
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const updated = await updateWeight(id, Number(editText));
      setWeights((current) => current.map((log) => (log.id === id ? updated : log)));
      // 위 입력칸은 최근 값에서 시작한다 — 틀린 값이 그대로 남아 다시 저장되지 않게 맞춘다.
      if (weights[0]?.id === id && weight === weights[0].weight_kg) {
        setWeightText(String(updated.weight_kg));
      }
      setEditingId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  const remove = async (log: WeightLog) => {
    const confirmed = await confirmDialog({
      title: '기록 삭제',
      message: `${formatMeasuredAt(log.measured_at)} ${log.weight_kg.toLocaleString()} kg 기록을 삭제할까요? 되돌릴 수 없어요.`,
      confirmLabel: '삭제',
      destructive: true,
    });

    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage(null);

    try {
      await deleteWeight(log.id);
      const remaining = weights.filter((item) => item.id !== log.id);
      setWeights(remaining);
      // 위 입력칸이 지운 값에서 시작하지 않게 맞춘다. 사용자가 이미 바꿔 적은 값은 덮지 않는다.
      if (weights[0]?.id === log.id && weight === log.weight_kg) {
        setWeightText(remaining.length > 0 ? String(remaining[0].weight_kg) : '');
      }
      setEditingId(null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : '알 수 없는 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Screen
      footer={
        // 고치는 중에는 숨긴다 — 고친 값을 저장하려다 오늘 기록을 새로 만들지 않게.
        editingId === null ? (
          <ChunkyButton
            disabled={!isValid}
            label="오늘 몸무게 적기"
            loading={isSaving}
            onPress={() => void save()}
            tone="care"
          />
        ) : undefined
      }
      keyboard="avoid">
      <DetailHeader caption="잰 날만 적어요" title="체중 기록" tone="care" />

      <View style={[styles.card, styles.inputCard]}>
        <Text style={styles.inputLabel}>오늘 몸무게</Text>
        <View style={styles.stepper}>
          <StepButton
            disabled={!canStep}
            label="0.1킬로그램 빼기"
            onPress={() => step(-1)}
            symbol="−"
          />
          <View style={styles.inputRow}>
            <TextInput
              accessibilityLabel="오늘 몸무게(킬로그램)"
              keyboardType="numeric"
              onChangeText={setWeightText}
              placeholder="70.5"
              placeholderTextColor="#a9a6a1"
              style={styles.input}
              value={weightText}
            />
            <Text style={styles.unit}>kg</Text>
          </View>
          <StepButton
            disabled={!canStep}
            label="0.1킬로그램 더하기"
            onPress={() => step(1)}
            symbol="+"
          />
        </View>
        {weights.length > 0 ? (
          <Text style={styles.inputHint}>지난번 값에서 시작해요. ± 로 조금씩 맞추면 돼요.</Text>
        ) : null}
      </View>

      {errorMessage && editingId === null ? (
        <ErrorBanner message={errorMessage} onRetry={() => void loadWeights()} />
      ) : null}

      <View style={[styles.card, styles.listCard]}>
        <Text style={styles.sectionTitle}>최근 기록</Text>

        {isLoading ? (
          <LoadingState label="체중 기록을 불러오는 중입니다." />
        ) : weights.length === 0 ? (
          <View style={styles.stateBox}>
            <MaterialIcons color="#a9a6a1" name="monitor-weight" size={32} />
            <Text style={styles.stateText}>아직 기록이 없어요. 첫 체중을 기록해보세요.</Text>
          </View>
        ) : (
          weights.slice(0, RECENT_LIMIT).map((log, index) => {
            const previous = weights[index + 1];
            const measuredAt = formatMeasuredAt(log.measured_at);

            if (log.id === editingId) {
              return (
                <View key={log.id} style={styles.editRow}>
                  <View style={styles.editHead}>
                    <Text style={styles.editDate}>{measuredAt}</Text>
                    <RowButton
                      accessibilityLabel={`${measuredAt} 기록 삭제`}
                      disabled={isSaving}
                      label="삭제"
                      onPress={() => void remove(log)}
                    />
                  </View>
                  <View style={styles.editControls}>
                    <TextInput
                      accessibilityLabel={`${measuredAt} 몸무게 고치기(킬로그램)`}
                      autoFocus
                      editable={!isSaving}
                      keyboardType="numeric"
                      onChangeText={setEditText}
                      selectTextOnFocus
                      style={styles.editInput}
                      value={editText}
                    />
                    <Text style={styles.editUnit}>kg</Text>
                    <RowButton
                      disabled={isSaving}
                      label="취소"
                      onPress={() => setEditingId(null)}
                    />
                    <RowButton
                      disabled={isSaving || !isValidWeight(Number(editText))}
                      label="저장"
                      onPress={() => void saveEdit(log.id)}
                    />
                  </View>
                  {/* 목록 아래쪽을 고칠 때도 보이게 그 줄에 띄운다. */}
                  {errorMessage ? (
                    <ErrorBanner
                      actionLabel="확인"
                      message={errorMessage}
                      onRetry={() => setErrorMessage(null)}
                    />
                  ) : null}
                </View>
              );
            }

            return (
              <View key={log.id} style={styles.weightRow}>
                <Text style={styles.weightDate}>{measuredAt}</Text>
                <Text style={styles.weightValue}>{`${log.weight_kg.toLocaleString()} kg`}</Text>
                {previous !== undefined ? (
                  <Text style={styles.weightDiff}>{formatDiff(log.weight_kg, previous.weight_kg)}</Text>
                ) : null}
                <RowButton
                  accessibilityLabel={`${measuredAt} 기록 수정`}
                  disabled={isSaving}
                  label="수정"
                  onPress={() => {
                    setErrorMessage(null);
                    setEditText(String(log.weight_kg));
                    setEditingId(log.id);
                  }}
                />
              </View>
            );
          })
        )}
      </View>

      <Text style={styles.notice}>
        변화는 색 없이 숫자로만 보여 드려요. 잘못 적은 값은 기록 옆의 수정을 눌러 고치거나
        지울 수 있어요.
      </Text>
    </Screen>
  );
}

// 검증 범위는 프로필의 몸무게 입력과 동일하다.
function isValidWeight(weight: number): boolean {
  return Number.isFinite(weight) && weight >= 20 && weight <= 300;
}

// 직전 기록 대비. 색·화살표 없이 숫자만 — 늘고 준 것을 앱이 좋다 나쁘다 판정하지 않는다.
function formatDiff(current: number, previous: number): string {
  const tenths = Math.round((current - previous) * 10);

  if (tenths === 0) {
    return '±0';
  }

  return `${tenths > 0 ? '+' : '−'}${(Math.abs(tenths) / 10).toFixed(1)}`;
}

function RowButton({
  accessibilityLabel,
  disabled,
  label,
  onPress,
}: {
  accessibilityLabel?: string;
  disabled: boolean;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.rowButton,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <Text style={styles.rowButtonText}>{label}</Text>
    </Pressable>
  );
}

function StepButton({
  disabled,
  label,
  onPress,
  symbol,
}: {
  disabled: boolean;
  label: string;
  onPress: () => void;
  symbol: string;
}) {
  return (
    <Pressable
      accessibilityLabel={label}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.stepButton,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}>
      <Text style={styles.stepSymbol}>{symbol}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 5,
    borderColor: '#e4e2de',
    borderRadius: 20,
    borderWidth: 2,
  },
  disabled: {
    opacity: 0.5,
  },
  editControls: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  editDate: {
    color: '#5c5b57',
    fontSize: 15,
  },
  editHead: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  editInput: {
    backgroundColor: '#eef7f5',
    borderColor: '#bee2dd',
    borderRadius: 12,
    borderWidth: 2,
    color: '#22211f',
    flex: 1,
    fontSize: 17,
    fontWeight: '800',
    height: 44,
    minWidth: 0,
    paddingHorizontal: 12,
    paddingVertical: 0,
  },
  editRow: {
    borderTopColor: '#e4e2de',
    borderTopWidth: 2,
    gap: 6,
    paddingVertical: 10,
  },
  editUnit: {
    color: '#5c5b57',
    fontSize: 15,
  },
  input: {
    backgroundColor: '#eef7f5',
    borderColor: '#bee2dd',
    borderRadius: 16,
    borderWidth: 2,
    color: '#22211f',
    fontFamily: DISPLAY_FONT,
    fontSize: 40,
    height: 64,
    paddingHorizontal: 8,
    paddingVertical: 0,
    textAlign: 'center',
    width: 128,
  },
  inputCard: {
    alignItems: 'center',
    gap: 12,
    padding: 16,
  },
  inputHint: {
    color: '#5c5b57',
    fontSize: 15,
    lineHeight: 21,
    textAlign: 'center',
  },
  inputLabel: {
    alignSelf: 'flex-start',
    color: '#22211f',
    fontFamily: DISPLAY_FONT,
    fontSize: 19,
  },
  inputRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
  },
  listCard: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  notice: {
    color: '#5c5b57',
    fontSize: 15,
    lineHeight: 22,
  },
  pressed: {
    opacity: 0.74,
  },
  rowButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    minWidth: 44,
  },
  rowButtonText: {
    color: '#2a7d76',
    fontSize: 15,
    fontWeight: '800',
  },
  sectionTitle: {
    color: '#22211f',
    fontFamily: DISPLAY_FONT,
    fontSize: 20,
    paddingBottom: 6,
  },
  stateBox: {
    alignItems: 'center',
    gap: 12,
    padding: 24,
  },
  stateText: {
    color: '#5c5b57',
    fontSize: 15,
    textAlign: 'center',
  },
  stepButton: {
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderBottomWidth: 4,
    borderColor: '#e4e2de',
    borderRadius: 26,
    borderWidth: 2,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  stepSymbol: {
    color: '#22211f',
    fontFamily: DISPLAY_FONT,
    fontSize: 24,
  },
  stepper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 10,
  },
  unit: {
    color: '#5c5b57',
    fontFamily: DISPLAY_FONT,
    fontSize: 20,
  },
  weightDate: {
    color: '#5c5b57',
    flex: 1,
    fontSize: 15,
  },
  weightDiff: {
    color: '#5c5b57',
    fontSize: 15,
    minWidth: 40,
    textAlign: 'right',
  },
  weightRow: {
    alignItems: 'center',
    borderTopColor: '#e4e2de',
    borderTopWidth: 2,
    flexDirection: 'row',
    gap: 8,
    minHeight: 44,
  },
  weightValue: {
    color: '#22211f',
    fontSize: 15,
    fontWeight: '800',
  },
});
