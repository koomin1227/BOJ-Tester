import * as assert from 'assert';

// You can import and use all API from the 'vscode' module
// as well as import your extension to test it
import * as vscode from 'vscode';
import { parseProblemHtml } from '../utils/problemParser';
import { normalizeOutput } from '../utils/testCaseRunner';
import { addTestCase, deleteTestCase } from '../utils/testCaseManager';
import { Problem } from '../types';

suite('Extension Test Suite', () => {
	vscode.window.showInformationMessage('Start all tests.');

	test('Sample test', () => {
		assert.strictEqual(-1, [1, 2, 3].indexOf(5));
		assert.strictEqual(-1, [1, 2, 3].indexOf(0));
	});

	test('parseProblemHtml preserves leading whitespace in sample output (BOJ 5338)', () => {
		const html = `
			<span id="problem_title">마이크로소프트 로고</span>
			<table id="problem-info"><tbody><tr><td>1 초 </td><td>128 MB</td><td>32854</td><td>25829</td><td>24353</td><td>79.733%</td></tr></tbody></table>
			<section id="sampleinput1"><pre class="sampledata" id="sample-input-1"></pre></section>
			<section id="sampleoutput1"><pre class="sampledata" id="sample-output-1">       _.-;;-._
'-..-'|   ||   |
'-..-'|_.-;;-._|
'-..-'|   ||   |
'-..-'|_.-''-._|
</pre></section>
		`;

		const problem = parseProblemHtml(5338, html);
		assert.deepStrictEqual(problem.inputs, ['']);
		assert.deepStrictEqual(problem.outputs, [
			"       _.-;;-._\n'-..-'|   ||   |\n'-..-'|_.-;;-._|\n'-..-'|   ||   |\n'-..-'|_.-''-._|"
		]);
	});

	test('parseProblemHtml preserves leading and trailing spaces in sample input', () => {
		const html = `
			<span id="problem_title">단어의 개수</span>
			<table id="problem-info"><tbody><tr><td>2 초 </td><td>128 MB</td><td>1</td><td>1</td><td>1</td><td>100%</td></tr></tbody></table>
			<section id="sampleinput1"><pre class="sampledata" id="sample-input-1"> The first character is a blank\r\n</pre></section>
			<section id="sampleoutput1"><pre class="sampledata" id="sample-output-1">6\r\n</pre></section>
			<section id="sampleinput2"><pre class="sampledata" id="sample-input-2">The last character is a blank \n</pre></section>
			<section id="sampleoutput2"><pre class="sampledata" id="sample-output-2">6\n</pre></section>
		`;

		const problem = parseProblemHtml(1152, html);
		assert.deepStrictEqual(problem.inputs, [
			' The first character is a blank',
			'The last character is a blank '
		]);
		assert.deepStrictEqual(problem.outputs, ['6', '6']);
	});

	test('normalizeOutput preserves leading whitespace and strips trailing line/EOF whitespace', () => {
		const raw = "       _.-;;-._  \r\n'-..-'|   ||   | \r\n\r\n";
		assert.strictEqual(normalizeOutput(raw), "       _.-;;-._\n'-..-'|   ||   |");
		assert.strictEqual(normalizeOutput("\n       _.-;;-._\n"), "\n       _.-;;-._");
	});

	test('parseProblemHtml preserves intentional leading blank line in sample output', () => {
		const html = `
			<span id="problem_title">테스트</span>
			<table id="problem-info"><tbody><tr><td>1 초 </td><td>128 MB</td><td>1</td><td>1</td><td>1</td><td>100%</td></tr></tbody></table>
			<section id="sampleinput1"><pre class="sampledata" id="sample-input-1"></pre></section>
			<section id="sampleoutput1"><pre class="sampledata" id="sample-output-1">\n\n  leading blank\n</pre></section>
		`;

		const problem = parseProblemHtml(1, html);
		assert.deepStrictEqual(problem.outputs, ['\n  leading blank']);
	});

	test('deleteTestCase removes both input and output at the same index', () => {
		const problem: Problem = {
			id: 1000,
			title: 'A+B',
			descriptions: [],
			inputs: ['1 2'],
			outputs: ['3'],
			DefaultTestCaseCount: 1,
			problemStats: {
				timeLimit: '2 초',
				memoryLimit: '128 MB',
				submissions: 1,
				correctSubmissions: 1,
				solvers: 1,
				correctRate: 100,
			},
		};

		addTestCase('3 4', '7', problem);
		addTestCase('5 6', '11', problem);
		deleteTestCase(0, problem);
		assert.deepStrictEqual(problem.inputs, ['1 2', '3 4', '5 6']);
		assert.deepStrictEqual(problem.outputs, ['3', '7', '11']);

		deleteTestCase(1, problem);
		assert.deepStrictEqual(problem.inputs, ['1 2', '5 6']);
		assert.deepStrictEqual(problem.outputs, ['3', '11']);
	});
});
